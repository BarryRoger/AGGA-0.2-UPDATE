import hashlib
from django.core.management import call_command
from rest_framework import status
from rest_framework.test import APITestCase

from apps.accounts.models import User


class AGGABackendFlowTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('seed_agga')

    def _login(self, email: str, password: str):
        resp = self.client.post('/api/v1/auth/login/', {'email': email, 'password': password}, format='json')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {resp.data['access']}")
        return resp

    def test_unified_login_refresh_and_logout_blacklist(self):
        resp = self._login('ibrahim@agga-demo.io', 'agga2026')
        self.assertEqual(resp.data['user']['platformRole'], 'user')
        self.assertIn('agga_refresh_token', resp.cookies)

        # Refresh via HttpOnly cookie
        refresh_resp = self.client.post('/api/v1/auth/refresh/')
        self.assertEqual(refresh_resp.status_code, status.HTTP_200_OK)
        self.assertIn('access', refresh_resp.data)

        # Logout blacklists refresh cookie
        logout_resp = self.client.post('/api/v1/auth/logout/')
        self.assertEqual(logout_resp.status_code, status.HTTP_200_OK)

    def test_suspended_user_rejected_immediately_even_with_valid_jwt(self):
        self._login('khalid.a@agga-demo.io', 'agga2026')
        me_ok = self.client.get('/api/v1/auth/me/')
        self.assertEqual(me_ok.status_code, status.HTTP_200_OK)

        # Admin suspends user in DB
        user = User.objects.get(email='khalid.a@agga-demo.io')
        user.status = User.AccountStatus.SUSPENDED
        user.save()

        # Existing Access Token must be rejected immediately
        me_denied = self.client.get('/api/v1/auth/me/')
        self.assertEqual(me_denied.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_admin_oversight_and_non_admin_forbidden(self):
        # Standard user blocked from /api/v1/admin/
        self._login('ibrahim@agga-demo.io', 'agga2026')
        denied = self.client.get('/api/v1/admin/overview/')
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)

        # System Admin allowed
        self._login('admin@agga-demo.io', 'admin2026')
        ok = self.client.get('/api/v1/admin/overview/')
        self.assertEqual(ok.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(ok.data['stats']['totalUsers'], 8)

    def test_presign_sha256_dedup_local_upload_and_confirm(self):
        self._login('ibrahim@agga-demo.io', 'agga2026')
        payload = b'AGGA-TEST-3D-MODEL-BINARY-CONTENT'
        sha256 = hashlib.sha256(payload).hexdigest()

        # Step 1: Presign
        presign = self.client.post(
            '/api/v1/projects/proj-game-assets/assets/presign/',
            {
                'name': 'Shield_Test.glb',
                'displayName': 'Test Shield',
                'fileType': '3d_model',
                'fileSizeBytes': len(payload),
                'sha256Hash': sha256,
            },
            format='json',
        )
        self.assertEqual(presign.status_code, status.HTTP_201_CREATED)
        upload_url = presign.data['uploadTarget']['url']
        version_id = presign.data['versionId']

        # Step 2: PUT binary to local upload URL
        put_resp = self.client.put(upload_url, data=payload, content_type='application/octet-stream')
        self.assertEqual(put_resp.status_code, status.HTTP_200_OK)

        # Step 3: Confirm upload
        confirm = self.client.post(
            '/api/v1/projects/proj-game-assets/assets/confirm/',
            {'versionId': version_id},
            format='json',
        )
        self.assertEqual(confirm.status_code, status.HTTP_200_OK)
        self.assertEqual(confirm.data['version']['uploadStatus'], 'ready')

        # Step 4: Duplicate SHA-256 must return 409 Conflict before uploading a single byte
        dup = self.client.post(
            '/api/v1/projects/proj-game-assets/assets/presign/',
            {
                'name': 'Shield_Duplicate.glb',
                'fileType': '3d_model',
                'fileSizeBytes': len(payload),
                'sha256Hash': sha256,
            },
            format='json',
        )
        self.assertEqual(dup.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(dup.data['code'], 'duplicate_asset')

    def test_dependency_protected_asset_deletion_409_then_force(self):
        self._login('ibrahim@agga-demo.io', 'agga2026')
        # ast-2 (KnightArmor_PBR_4K.png) is referenced by ast-1 (HeroKnight_Rig.glb)
        conflict = self.client.delete('/api/v1/projects/proj-game-assets/assets/ast-2/')
        self.assertEqual(conflict.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(conflict.data['code'], 'dependency_conflict')
        self.assertTrue(len(conflict.data['dependentAssets']) >= 1)

        # With force=true it succeeds
        forced = self.client.delete('/api/v1/projects/proj-game-assets/assets/ast-2/?force=true')
        self.assertEqual(forced.status_code, status.HTTP_204_NO_CONTENT)
