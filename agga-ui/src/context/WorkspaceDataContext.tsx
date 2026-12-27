import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  ActivityLogItem,
  Asset,
  AssetDependency,
  AssetReview,
  AssetVersion,
  CommentItem,
  DependencyType,
  MemberPermissions,
  PhaseStatus,
  ProjectPhase,
  ReleaseNoteSummary,
  ReviewStatus,
  Task,
  TaskPriority,
  TaskStatus,
} from '../types/agga';
import {
  DEMO_ACTIVITIES,
  DEMO_ASSETS,
  DEMO_COMMENTS,
  DEMO_DEPENDENCIES,
  DEMO_PHASES,
  DEMO_RELEASE_NOTES,
  DEMO_REVIEWS,
  DEMO_TASKS,
  DEMO_VERSIONS,
} from '../data/mockData';
import { usePrototypeSession } from './PrototypeSessionContext';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import { assetService } from '../services/assetService';
import { collaborationService } from '../services/collaborationService';

interface WorkspaceDataValue {
  phases: ProjectPhase[];
  tasks: Task[];
  assets: Asset[];
  versions: AssetVersion[];
  dependencies: AssetDependency[];
  reviews: AssetReview[];
  comments: CommentItem[];
  activities: ActivityLogItem[];
  releaseNotes: ReleaseNoteSummary[];

  // Phase actions
  addPhase: (
    projectId: string,
    name: string,
    startDate: string,
    endDate: string,
    progress: number
  ) => void;
  updatePhaseStatus: (phaseId: string, status: PhaseStatus, progress: number) => void;
  deletePhase: (phaseId: string) => void;

  // Task actions
  createTask: (input: {
    projectId: string;
    title: string;
    description: string;
    assigneeId: string;
    priority: TaskPriority;
    dueDate: string;
    linkedAssetIds: string[];
  }) => void;
  updateTask: (taskId: string, patch: Partial<Task>) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  deleteTask: (taskId: string) => void;

  // Asset, Version & Lock actions
  uploadNewAsset: (input: {
    projectId: string;
    name: string;
    displayName: string;
    fileType: Asset['fileType'];
    tags: string[];
    description: string;
    notes: string;
  }) => void;
  uploadAssetVersion: (assetId: string, versionNumber: string, notes: string) => void;
  restoreAssetVersion: (assetId: string, versionId: string) => void;
  toggleAssetLock: (assetId: string) => void;
  deleteAsset: (assetId: string) => void;

  // Dependency actions
  addDependency: (input: {
    projectId: string;
    sourceAssetId: string;
    targetAssetId: string;
    type: DependencyType;
    description: string;
  }) => void;
  deleteDependency: (depId: string) => void;
  getDependentAssets: (assetId: string) => Asset[];

  // Review actions
  decideReview: (reviewId: string, decision: ReviewStatus, comments: string) => void;
  submitAssetForReview: (projectId: string, assetId: string, notes: string) => void;

  // Comments & Discussions
  addComment: (input: {
    projectId: string;
    topic: string;
    content: string;
    taskId?: string;
    assetId?: string;
  }) => void;
  deleteComment: (commentId: string) => void;

  // AI Release Summary
  generateReleaseSummary: (projectId: string, projectName: string) => void;

  // Helper to log custom activity
  logActivity: (
    projectId: string,
    actionType: ActivityLogItem['actionType'],
    arDesc: string,
    enDesc: string
  ) => void;
}

const WorkspaceDataContext = createContext<WorkspaceDataValue | null>(null);

export const WorkspaceDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, currentUser, activeProjectId } = usePrototypeSession();

  const [phases, setPhases] = useState<ProjectPhase[]>(DEMO_PHASES);
  const [tasks, setTasks] = useState<Task[]>(DEMO_TASKS);
  const [assets, setAssets] = useState<Asset[]>(DEMO_ASSETS);
  const [versions, setVersions] = useState<AssetVersion[]>(DEMO_VERSIONS);
  const [dependencies, setDependencies] = useState<AssetDependency[]>(DEMO_DEPENDENCIES);
  const [reviews, setReviews] = useState<AssetReview[]>(DEMO_REVIEWS);
  const [comments, setComments] = useState<CommentItem[]>(DEMO_COMMENTS);
  const [activities, setActivities] = useState<ActivityLogItem[]>(DEMO_ACTIVITIES);
  const [releaseNotes, setReleaseNotes] = useState<ReleaseNoteSummary[]>(DEMO_RELEASE_NOTES);

  const loadProjectWorkspace = useCallback(async (projectId: string) => {
    try {
      const [fetchedPhases, fetchedTasks, assetPayload, collabPayload, fetchedNotes] =
        await Promise.all([
          projectService.listPhases(projectId),
          taskService.listTasks(projectId),
          assetService.listAssets(projectId),
          collaborationService.getOverview(projectId),
          collaborationService.listReleaseNotes(projectId),
        ]);

      setPhases((prev) => [
        ...prev.filter((p) => p.projectId !== projectId),
        ...fetchedPhases,
      ]);
      setTasks((prev) => [
        ...prev.filter((t) => t.projectId !== projectId),
        ...fetchedTasks,
      ]);
      setAssets((prev) => [
        ...prev.filter((a) => a.projectId !== projectId),
        ...assetPayload.assets,
      ]);
      const projAssetIds = new Set(assetPayload.assets.map((a) => a.id));
      setVersions((prev) => [
        ...prev.filter((v) => !projAssetIds.has(v.assetId)),
        ...assetPayload.versions,
      ]);
      setDependencies((prev) => [
        ...prev.filter((d) => d.projectId !== projectId),
        ...assetPayload.dependencies,
      ]);
      setReviews((prev) => [
        ...prev.filter((r) => r.projectId !== projectId),
        ...collabPayload.reviews,
      ]);
      setComments((prev) => [
        ...prev.filter((c) => c.projectId !== projectId),
        ...collabPayload.comments,
      ]);
      setActivities((prev) => [
        ...prev.filter((a) => a.projectId !== projectId),
        ...collabPayload.activities,
      ]);
      setReleaseNotes((prev) => [
        ...prev.filter((n) => n.projectId !== projectId),
        ...fetchedNotes,
      ]);
    } catch {
      // Keep cached data if project is not accessible yet
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || currentUser.platformRole === 'system_admin' || !activeProjectId) {
      return;
    }
    loadProjectWorkspace(activeProjectId);
  }, [isAuthenticated, currentUser.platformRole, activeProjectId, loadProjectWorkspace]);

  const logActivity = (
    projectId: string,
    actionType: ActivityLogItem['actionType'],
    arDesc: string,
    enDesc: string
  ) => {
    const d = new Date();
    const stamp = `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`;
    setActivities((prev) => [
      {
        id: `act-${Date.now().toString(36)}`,
        projectId,
        actorId: currentUser.id,
        actionType,
        description: { ar: arDesc, en: enDesc },
        createdAt: stamp,
      },
      ...prev,
    ]);
  };

  const addPhase: WorkspaceDataValue['addPhase'] = (
    projectId,
    name,
    startDate,
    endDate,
    progress
  ) => {
    projectService
      .createPhase(projectId, { name, startDate, endDate, progress })
      .then((created) => {
        setPhases((prev) => [...prev, created]);
        loadProjectWorkspace(projectId);
      })
      .catch(() => {});
  };

  const updatePhaseStatus = (phaseId: string, status: PhaseStatus, progress: number) => {
    const phase = phases.find((p) => p.id === phaseId);
    if (!phase) return;
    projectService
      .updatePhase(phase.projectId, phaseId, { status, progress })
      .then((updated) => {
        setPhases((prev) => prev.map((p) => (p.id === phaseId ? updated : p)));
      })
      .catch(() => {});
  };

  const deletePhase = (phaseId: string) => {
    const phase = phases.find((p) => p.id === phaseId);
    if (!phase) return;
    projectService
      .deletePhase(phase.projectId, phaseId)
      .then(() => {
        setPhases((prev) => prev.filter((p) => p.id !== phaseId));
      })
      .catch(() => {});
  };

  const createTask: WorkspaceDataValue['createTask'] = (input) => {
    taskService
      .createTask(input.projectId, input)
      .then((created) => {
        setTasks((prev) => [created, ...prev]);
        loadProjectWorkspace(input.projectId);
      })
      .catch(() => {});
  };

  const updateTask = (taskId: string, patch: Partial<Task>) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    taskService
      .updateTask(task.projectId, taskId, patch)
      .then((updated) => {
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      })
      .catch(() => {});
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    taskService
      .updateTaskStatus(task.projectId, taskId, status)
      .then((updated) => {
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
        loadProjectWorkspace(task.projectId);
      })
      .catch(() => {});
  };

  const deleteTask = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    taskService
      .deleteTask(task.projectId, taskId)
      .then(() => {
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
      })
      .catch(() => {});
  };

  const uploadNewAsset: WorkspaceDataValue['uploadNewAsset'] = (input) => {
    assetService
      .createAssetMetadata(input.projectId, input)
      .then(({ asset, version }) => {
        setAssets((prev) => [asset, ...prev]);
        setVersions((prev) => [version, ...prev]);
        loadProjectWorkspace(input.projectId);
      })
      .catch(() => {});
  };

  const uploadAssetVersion = (assetId: string, versionNumber: string, notes: string) => {
    const asset = assets.find((a) => a.id === assetId);
    if (!asset) return;
    assetService
      .createVersionMetadata(asset.projectId, assetId, versionNumber, notes)
      .then(({ asset: updatedAsset, version }) => {
        setAssets((prev) => prev.map((a) => (a.id === assetId ? updatedAsset : a)));
        setVersions((prev) => [
          ...prev.map((v) => (v.assetId === assetId ? { ...v, isCurrent: false } : v)),
          version,
        ]);
        loadProjectWorkspace(asset.projectId);
      })
      .catch(() => {});
  };

  const restoreAssetVersion = (assetId: string, versionId: string) => {
    const asset = assets.find((a) => a.id === assetId);
    if (!asset) return;
    assetService
      .restoreVersion(asset.projectId, assetId, versionId)
      .then(({ asset: updatedAsset }) => {
        setAssets((prev) => prev.map((a) => (a.id === assetId ? updatedAsset : a)));
        setVersions((prev) =>
          prev.map((v) =>
            v.assetId === assetId ? { ...v, isCurrent: v.id === versionId } : v
          )
        );
        loadProjectWorkspace(asset.projectId);
      })
      .catch(() => {});
  };

  const toggleAssetLock = (assetId: string) => {
    const asset = assets.find((a) => a.id === assetId);
    if (!asset) return;
    assetService
      .toggleLock(asset.projectId, assetId)
      .then((updated) => {
        setAssets((prev) => prev.map((a) => (a.id === assetId ? updated : a)));
      })
      .catch(() => {});
  };

  const deleteAsset = (assetId: string) => {
    const asset = assets.find((a) => a.id === assetId);
    if (!asset) return;
    // DeleteRiskModal already confirms dependencies in UI before invoking deleteAsset
    assetService
      .deleteAsset(asset.projectId, assetId, true)
      .then(() => {
        setAssets((prev) => prev.filter((a) => a.id !== assetId));
        setDependencies((prev) =>
          prev.filter((d) => d.sourceAssetId !== assetId && d.targetAssetId !== assetId)
        );
        setReviews((prev) => prev.filter((r) => r.assetId !== assetId));
        loadProjectWorkspace(asset.projectId);
      })
      .catch(() => {});
  };

  const addDependency: WorkspaceDataValue['addDependency'] = (input) => {
    assetService
      .addDependency(input.projectId, input)
      .then((created) => {
        setDependencies((prev) => [...prev, created]);
        loadProjectWorkspace(input.projectId);
      })
      .catch(() => {});
  };

  const deleteDependency = (depId: string) => {
    const dep = dependencies.find((d) => d.id === depId);
    if (!dep) return;
    assetService
      .deleteDependency(dep.projectId, depId)
      .then(() => {
        setDependencies((prev) => prev.filter((d) => d.id !== depId));
      })
      .catch(() => {});
  };

  const getDependentAssets = (assetId: string) => {
    const depIds = dependencies
      .filter((d) => d.targetAssetId === assetId)
      .map((d) => d.sourceAssetId);
    return assets.filter((a) => depIds.includes(a.id));
  };

  const decideReview = (reviewId: string, decision: ReviewStatus, commentText: string) => {
    const review = reviews.find((r) => r.id === reviewId);
    if (!review) return;
    collaborationService
      .decideReview(review.projectId, reviewId, decision, commentText)
      .then(() => {
        loadProjectWorkspace(review.projectId);
      })
      .catch(() => {});
  };

  const submitAssetForReview = (projectId: string, assetId: string, notes: string) => {
    collaborationService
      .submitForReview(projectId, assetId, notes)
      .then(() => {
        loadProjectWorkspace(projectId);
      })
      .catch(() => {});
  };

  const addComment: WorkspaceDataValue['addComment'] = (input) => {
    collaborationService
      .addComment(input.projectId, input)
      .then((created) => {
        setComments((prev) => [created, ...prev]);
      })
      .catch(() => {});
  };

  const deleteComment = (commentId: string) => {
    const comment = comments.find((c) => c.id === commentId);
    if (!comment) return;
    collaborationService
      .deleteComment(comment.projectId, commentId)
      .then(() => {
        setComments((prev) => prev.filter((c) => c.id !== commentId));
      })
      .catch(() => {});
  };

  const generateReleaseSummary = (projectId: string, _projectName: string) => {
    collaborationService
      .generateReleaseSummary(projectId)
      .then((note) => {
        setReleaseNotes((prev) => [note, ...prev]);
      })
      .catch(() => {});
  };

  return (
    <WorkspaceDataContext.Provider
      value={{
        phases,
        tasks,
        assets,
        versions,
        dependencies,
        reviews,
        comments,
        activities,
        releaseNotes,
        addPhase,
        updatePhaseStatus,
        deletePhase,
        createTask,
        updateTask,
        updateTaskStatus,
        deleteTask,
        uploadNewAsset,
        uploadAssetVersion,
        restoreAssetVersion,
        toggleAssetLock,
        deleteAsset,
        addDependency,
        deleteDependency,
        getDependentAssets,
        decideReview,
        submitAssetForReview,
        addComment,
        deleteComment,
        generateReleaseSummary,
        logActivity,
      }}
    >
      {children}
    </WorkspaceDataContext.Provider>
  );
};

export function useWorkspaceData() {
  const ctx = useContext(WorkspaceDataContext);
  if (!ctx) throw new Error('useWorkspaceData must be used within WorkspaceDataProvider');
  return ctx;
}

export type PermissionKey = keyof MemberPermissions;
