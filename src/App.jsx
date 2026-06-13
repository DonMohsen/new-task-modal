import {
  memo,
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import {
  Bell,
  Bot,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock3,
  Columns3,
  Ellipsis,
  FileText,
  Flag,
  Folder,
  Gauge,
  Grid3X3,
  Hash,
  Home,
  Inbox,
  History,
  Link2,
  List,
  Lock,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  PanelLeft,
  Paperclip,
  Pencil,
  Plus,
  Reply,
  Search,
  Send,
  Settings,
  Share2,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Upload,
  UserRoundPlus,
  UsersRound,
  Wifi,
  X,
  Zap,
} from "lucide-react";

const STATUS_TONES = {
  gray: { dot: "#8c8f94", surface: "#f7f7f8", badge: "#8b8e93" },
  pink: { dot: "#cf1d63", surface: "#fff3f8", badge: "#ca145d" },
  red: { dot: "#d72b2b", surface: "#fff2f2", badge: "#d72828" },
  yellow: { dot: "#f0b400", surface: "#fff7dd", badge: "#f1b80b" },
  purple: { dot: "#6b4fd8", surface: "#f5f1ff", badge: "#6c4fe0" },
  blue: { dot: "#4271f6", surface: "#f0f5ff", badge: "#3f70f7" },
  green: { dot: "#19a66a", surface: "#effaf4", badge: "#18a466" },
  cyan: { dot: "#1697a6", surface: "#effbfc", badge: "#1697a6" },
};

const firstNames = ["مریم", "آرمان", "نوید", "سارا", "فرهاد", "نسترن"];

const taskTitles = [
  "برطرف کردن چانک و لودر سنگین",
  "برداشتن سیتی از لینک توربو",
  "رفتن توی گیت",
  "تاریخ تولید بلاک های فیکس",
  "انتقال جدول مقایسه با رقبا، به سی ام اس",
  "بررسی و پیدا کردن راه حل برای درست کردن سرویس کی وی",
  "لود پاسخ سوالهای متداول بصورت ssr",
  "متا های توربو بدون تغییر باشند همیشه",
  "کد یکبار مصرف ویتا آکادمی",
  "سیاه شدن سایت با خاموش کردن جاوا اسکریپت",
  "عکس پروفایل کاربر عادی و ادمین در اکانت ها",
  "ظاهر منوی موبایل فیکس",
  "ها api تغییر کل",
  "اضافه کردن بنر تخفیف فیکس و توربو",
  "تغییر صفحه 404",
  "لود نشدن استوری های توربو و فیکس",
  "هماهنگ کردن وضعیت پرداخت با پنل",
  "مرتب سازی فرم های ثبت نام",
  "بهینه سازی رندر کارت های بزرگ",
  "ثبت لاگ خطاهای سمت کاربر",
  "بازبینی رفتار اسکرول در موبایل",
  "بررسی دسترسی لینک های داخلی",
  "آپدیت متن های نوتیفیکیشن",
  "یکپارچه کردن رنگ وضعیت ها",
];

const extraStatuses = [
  ["ready", "READY", "green", 16],
  ["qa", "QA", "blue", 26],
  ["review", "REVIEW", "purple", 18],
  ["blocked", "BLOCKED", "red", 8],
  ["deploy", "DEPLOY", "green", 20],
  ["client", "CLIENT", "cyan", 14],
  ["sprint", "SPRINT", "pink", 28],
  ["design", "DESIGN", "purple", 15],
  ["seo", "SEO", "green", 24],
  ["frontend", "FRONTEND", "blue", 34],
  ["backend", "BACKEND", "yellow", 29],
  ["mobile", "MOBILE", "cyan", 21],
  ["content", "CONTENT", "pink", 19],
  ["research", "RESEARCH", "purple", 13],
  ["bugfix", "BUGFIX", "red", 33],
  ["support", "SUPPORT", "gray", 27],
  ["release", "RELEASE", "green", 17],
  ["waiting", "WAITING", "yellow", 22],
  ["cancelled", "CANCELLED", "red", 6],
  ["archive", "ARCHIVE", "gray", 10],
  ["done", "DONE", "green", 40],
];

const LONG_PRESS_MS = 520;
const LONG_PRESS_MOVE_TOLERANCE = 9;
const DRAG_START_THRESHOLD = 7;
const DROP_REORDER_THRESHOLD = 0.6;

function createTask(prefix, index, overrides = {}) {
  const title = taskTitles[index % taskTitles.length];
  const priorityCycle = ["Urgent", "Normal", "", "Low"];
  const priority = priorityCycle[index % priorityCycle.length];

  return {
    id: `${prefix}-${index + 1}`,
    title,
    assignees: firstNames.slice(index % 3, (index % 3) + 2),
    comments: index % 4 === 0 ? 2 : index % 3 === 0 ? 1 : 0,
    due: index % 5 === 0 ? "Feb 14" : index % 7 === 0 ? "Started Jan 5" : "",
    hasImage: index % 9 === 4 || overrides.hasImage,
    imageType: index % 2 === 0 ? "dashboard" : "table",
    priority,
    ...overrides,
  };
}

function makeTasks(prefix, count, offset = 0) {
  return Array.from({ length: count }, (_, index) => createTask(prefix, index + offset));
}

function createInitialBoard() {
  const coreColumns = [
    {
      id: "backlog-zero",
      title: "برای انجام",
      tone: "gray",
      tasks: [],
    },
    {
      id: "pending",
      title: "PENDING",
      tone: "pink",
      tasks: makeTasks("pending", 12, 0),
    },
    {
      id: "action",
      title: "در دست اقدام",
      tone: "red",
      tasks: [],
    },
    {
      id: "todo",
      title: "TO DO",
      tone: "gray",
      tasks: makeTasks("todo", 56, 6),
    },
    {
      id: "doing-zero",
      title: "در حال انجام",
      tone: "yellow",
      tasks: [],
    },
    {
      id: "progress",
      title: "IN PROGRESS",
      tone: "red",
      tasks: [
        createTask("progress", 13, {
          title: "اضافه کردن بنر تخفیف فیکس و توربو",
          hasImage: true,
          imageType: "hero",
          due: "Feb 14",
          priority: "",
        }),
        createTask("progress", 14, { title: "تغییر صفحه 404", priority: "" }),
        createTask("progress", 15, {
          title: "سی اس لود نشدن استوری های توربو و فیکس",
          hasImage: true,
          imageType: "screenshot",
          comments: 2,
          due: "Feb 14",
        }),
      ],
    },
  ];

  const generatedColumns = extraStatuses.map(([id, title, tone, count], columnIndex) => ({
    id,
    title,
    tone,
    tasks: makeTasks(id, count, columnIndex * 5),
  }));

  return {
    columns: [...coreColumns, ...generatedColumns],
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function moveTask(board, move) {
  const columns = board.columns.map((column) => ({
    ...column,
    tasks: [...column.tasks],
  }));
  const sourceColumn = columns.find((column) => column.id === move.fromColumnId);
  const targetColumn = columns.find((column) => column.id === move.toColumnId);

  if (!sourceColumn || !targetColumn) {
    return board;
  }

  const sourceIndex = sourceColumn.tasks.findIndex((task) => task.id === move.taskId);
  if (sourceIndex < 0) {
    return board;
  }

  const [task] = sourceColumn.tasks.splice(sourceIndex, 1);
  const targetIndex = clamp(move.toIndex, 0, targetColumn.tasks.length);
  targetColumn.tasks.splice(targetIndex, 0, {
    ...task,
    touchedAt: Date.now(),
  });

  return { columns };
}

function bulkMoveTasks(board, taskIds, targetColumnId) {
  if (!taskIds.size) return board;

  const movingTasks = [];
  const columns = board.columns.map((column) => {
    const remainingTasks = [];

    for (const task of column.tasks) {
      if (taskIds.has(task.id)) {
        movingTasks.push({ ...task, touchedAt: Date.now() });
      } else {
        remainingTasks.push(task);
      }
    }

    return { ...column, tasks: remainingTasks };
  });

  const targetColumn = columns.find((column) => column.id === targetColumnId);
  if (!targetColumn) return board;

  targetColumn.tasks = [...targetColumn.tasks, ...movingTasks];
  return { columns };
}

function bulkDeleteTasks(board, taskIds) {
  if (!taskIds.size) return board;

  return {
    columns: board.columns.map((column) => ({
      ...column,
      tasks: column.tasks.filter((task) => !taskIds.has(task.id)),
    })),
  };
}

function findTask(board, taskId) {
  for (const column of board.columns) {
    const task = column.tasks.find((candidate) => candidate.id === taskId);
    if (task) return task;
  }
  return null;
}

function getPointerDistance(startX, startY, x, y) {
  return Math.hypot(x - startX, y - startY);
}

function toPlainRect(rect) {
  return {
    height: rect.height,
    left: rect.left,
    top: rect.top,
    width: rect.width,
  };
}

function releasePressCapture(press) {
  if (!press?.captureNode || typeof press.pointerId !== "number") return;

  try {
    press.captureNode.releasePointerCapture?.(press.pointerId);
  } catch {
    // Pointer capture is best-effort; losing it should not affect the interaction.
  }
}

function fakeSaveMove() {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 420);
  });
}

function getEdgeDelta(position, start, end, edgeSize, maxSpeed) {
  if (position < start + edgeSize) {
    const strength = (start + edgeSize - position) / edgeSize;
    return -Math.ceil(maxSpeed * strength * strength);
  }

  if (position > end - edgeSize) {
    const strength = (position - (end - edgeSize)) / edgeSize;
    return Math.ceil(maxSpeed * strength * strength);
  }

  return 0;
}

function getDragTransform(activeDrag) {
  return `translate3d(${activeDrag.pointerX - activeDrag.offsetX}px, ${
    activeDrag.pointerY - activeDrag.offsetY
  }px, 0) rotate(2.2deg) scale(1.018)`;
}

function useTaskLayoutFlip(containerRef) {
  const previousPositionsRef = useRef(new Map());
  const activeAnimationsRef = useRef(new Map());

  const playMoveAnimation = useCallback((node, taskId, deltaY, scrollContainer) => {
    const runningAnimation = activeAnimationsRef.current.get(taskId);
    let startY = deltaY;

    if (runningAnimation) {
      const scrollRect = scrollContainer.getBoundingClientRect();
      const visualTop = node.getBoundingClientRect().top;
      const layoutTop = scrollRect.top + node.offsetTop - scrollContainer.scrollTop;
      const visualDelta = visualTop - layoutTop;

      if (Number.isFinite(visualDelta) && Math.abs(visualDelta) > 0.5) {
        startY = visualDelta;
      }
    }

    runningAnimation?.cancel();

    if (typeof node.animate === "function") {
      const animation = node.animate(
        [
          { transform: `translate3d(0, ${startY}px, 0)` },
          { transform: "translate3d(0, 0, 0)" },
        ],
        {
          duration: 115,
          easing: "cubic-bezier(0.18, 0.86, 0.2, 1)",
        },
      );

      activeAnimationsRef.current.set(taskId, animation);
      animation.onfinish = () => {
        if (activeAnimationsRef.current.get(taskId) === animation) {
          activeAnimationsRef.current.delete(taskId);
        }
      };
      animation.oncancel = animation.onfinish;
      return;
    }

    const previousTransition = node.style.transition;
    const previousTransform = node.style.transform;
    const previousWillChange = node.style.willChange;

    node.style.transition = "none";
    node.style.transform = `translate3d(0, ${startY}px, 0)`;
    node.style.willChange = "transform";

    let timeoutId = 0;
    const frameId = window.requestAnimationFrame(() => {
      node.style.transition = "transform 115ms cubic-bezier(0.18, 0.86, 0.2, 1)";
      node.style.transform = previousTransform;

      timeoutId = window.setTimeout(() => {
        if (activeAnimationsRef.current.get(taskId) !== fallbackAnimation) return;
        node.style.transition = previousTransition;
        node.style.transform = previousTransform;
        node.style.willChange = previousWillChange;
        activeAnimationsRef.current.delete(taskId);
      }, 135);
    });

    const fallbackAnimation = {
      cancel() {
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(timeoutId);
        node.style.transition = previousTransition;
        node.style.transform = previousTransform;
        node.style.willChange = previousWillChange;
      },
    };

    activeAnimationsRef.current.set(taskId, fallbackAnimation);
  }, []);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scrollContainer = container.querySelector(".column-scroll");
    if (!scrollContainer) return;

    const taskNodes = Array.from(scrollContainer.querySelectorAll("[data-task-id]"));
    const nextPositions = new Map();

    for (const node of taskNodes) {
      nextPositions.set(node.dataset.taskId, node.offsetTop);
    }

    const previousPositions = previousPositionsRef.current;

    for (const node of taskNodes) {
      const taskId = node.dataset.taskId;
      const previousTop = previousPositions.get(taskId);
      const nextTop = nextPositions.get(taskId);
      if (typeof previousTop !== "number" || typeof nextTop !== "number") continue;

      const deltaY = previousTop - nextTop;
      if (Math.abs(deltaY) < 0.5) continue;

      playMoveAnimation(node, taskId, deltaY, scrollContainer);
    }

    previousPositionsRef.current = nextPositions;
  });

  useEffect(
    () => () => {
      activeAnimationsRef.current.forEach((animation) => animation.cancel());
      activeAnimationsRef.current.clear();
    },
    [],
  );
}

function App() {
  const [board, setBoard] = useState(() => createInitialBoard());
  const [drag, setDrag] = useState(null);
  const [detailView, setDetailView] = useState(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState(() => new Set());
  const [lastSavedAt, setLastSavedAt] = useState("Now");
  const [isSaving, runSaveTransition] = useTransition();
  const [optimisticBoard, moveOptimistically] = useOptimistic(board, moveTask);

  const boardScrollRef = useRef(null);
  const columnRefs = useRef(new Map());
  const columnScrollRefs = useRef(new Map());
  const taskRefs = useRef(new Map());
  const dragRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const frameRef = useRef(0);
  const calculateTargetRef = useRef(null);
  const dragLayerRef = useRef(null);
  const finishDragRef = useRef(null);
  const listenersAttachedRef = useRef(false);
  const pendingPressRef = useRef(null);
  const pressListenersAttachedRef = useRef(false);
  const selectedTaskIdsRef = useRef(selectedTaskIds);
  const startDragFromPressRef = useRef(null);
  const detachPressListenersRef = useRef(null);
  const activeDragId = drag?.taskId ?? null;
  const selectedCount = selectedTaskIds.size;
  const isSelectionMode = selectedCount > 0;

  useEffect(() => {
    dragRef.current = drag;
  }, [drag]);

  useEffect(() => {
    selectedTaskIdsRef.current = selectedTaskIds;
  }, [selectedTaskIds]);

  const registerColumn = useCallback((columnId, node) => {
    if (node) {
      columnRefs.current.set(columnId, node);
    } else {
      columnRefs.current.delete(columnId);
    }
  }, []);

  const registerColumnScroll = useCallback((columnId, node) => {
    if (node) {
      columnScrollRefs.current.set(columnId, node);
    } else {
      columnScrollRefs.current.delete(columnId);
    }
  }, []);

  const registerTask = useCallback((taskId, node) => {
    if (node) {
      taskRefs.current.set(taskId, node);
    } else {
      taskRefs.current.delete(taskId);
    }
  }, []);

  const selectTask = useCallback((taskId) => {
    setSelectedTaskIds((currentSelection) => {
      if (currentSelection.has(taskId)) return currentSelection;

      const nextSelection = new Set(currentSelection);
      nextSelection.add(taskId);
      return nextSelection;
    });
  }, []);

  const toggleTaskSelection = useCallback((taskId) => {
    setSelectedTaskIds((currentSelection) => {
      const nextSelection = new Set(currentSelection);

      if (nextSelection.has(taskId)) {
        nextSelection.delete(taskId);
      } else {
        nextSelection.add(taskId);
      }

      return nextSelection;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedTaskIds(new Set());
  }, []);

  const openTaskDetail = useCallback((taskId, originRect) => {
    setDetailView({
      id: `${taskId}-${Date.now()}`,
      originRect,
      taskId,
    });
  }, []);

  const closeTaskDetail = useCallback(() => {
    setDetailView(null);
  }, []);

  const getTaskRect = useCallback((taskId, fallbackRect) => {
    const node = taskRefs.current.get(taskId);
    if (!node) return fallbackRect;

    const rect = node.getBoundingClientRect();
    const isVisible =
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.right > 0 &&
      rect.top < window.innerHeight &&
      rect.left < window.innerWidth;

    return isVisible ? toPlainRect(rect) : fallbackRect;
  }, []);

  const completeBulkAction = useCallback(() => {
    setSelectedTaskIds(new Set());
    setLastSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  }, []);

  const moveSelectedTasks = useCallback(
    (targetColumnId) => {
      const taskIds = new Set(selectedTaskIdsRef.current);
      if (!taskIds.size) return;

      runSaveTransition(async () => {
        startTransition(() => {
          setBoard((currentBoard) => bulkMoveTasks(currentBoard, taskIds, targetColumnId));
          setSelectedTaskIds(new Set());
        });
        await fakeSaveMove();
        startTransition(completeBulkAction);
      });
    },
    [completeBulkAction, runSaveTransition],
  );

  const deleteSelectedTasks = useCallback(() => {
    const taskIds = new Set(selectedTaskIdsRef.current);
    if (!taskIds.size) return;

    runSaveTransition(async () => {
      startTransition(() => {
        setBoard((currentBoard) => bulkDeleteTasks(currentBoard, taskIds));
        setSelectedTaskIds(new Set());
      });
      await fakeSaveMove();
      startTransition(completeBulkAction);
    });
  }, [completeBulkAction, runSaveTransition]);

  const calculateDropTarget = useCallback(
    (point, activeDrag) => {
      const boardEl = boardScrollRef.current;
      const boardRect = boardEl?.getBoundingClientRect();
      let targetColumnId = activeDrag.targetColumnId;

      if (boardRect && point.y >= boardRect.top - 24 && point.y <= boardRect.bottom + 24) {
        const elementAtPoint = document.elementFromPoint(point.x, point.y);
        const columnAtPoint = elementAtPoint?.closest?.("[data-column-id]");

        if (columnAtPoint) {
          targetColumnId = columnAtPoint.dataset.columnId;
        } else {
          let closestColumn = null;
          let closestDistance = Number.POSITIVE_INFINITY;

          columnRefs.current.forEach((node, columnId) => {
            const rect = node.getBoundingClientRect();
            const isVisible = rect.right >= boardRect.left && rect.left <= boardRect.right;
            if (!isVisible) return;

            const distance =
              point.x >= rect.left && point.x <= rect.right
                ? 0
                : Math.min(Math.abs(point.x - rect.left), Math.abs(point.x - rect.right));

            if (distance < closestDistance) {
              closestDistance = distance;
              closestColumn = columnId;
            }
          });

          if (closestColumn) {
            targetColumnId = closestColumn;
          }
        }
      }

      const targetColumn = optimisticBoard.columns.find((column) => column.id === targetColumnId);
      if (!targetColumn) {
        return {
          targetColumnId: activeDrag.targetColumnId,
          targetIndex: activeDrag.targetIndex,
        };
      }

      const visibleTasks = targetColumn.tasks.filter((task) => task.id !== activeDrag.taskId);
      let targetIndex = visibleTasks.length;
      const targetScroll = columnScrollRefs.current.get(targetColumnId);
      const targetScrollRect = targetScroll?.getBoundingClientRect();
      const draggedTop = point.y - activeDrag.offsetY;
      const draggedBottom = draggedTop + activeDrag.height;
      const isMovingDown = (activeDrag.directionY ?? 1) >= 0;
      const compareY = isMovingDown ? draggedBottom : draggedTop;
      const thresholdRatio = isMovingDown ? DROP_REORDER_THRESHOLD : 1 - DROP_REORDER_THRESHOLD;

      for (let index = 0; index < visibleTasks.length; index += 1) {
        const node = taskRefs.current.get(visibleTasks[index].id);
        if (!node) continue;
        const cardTop =
          targetScroll && targetScrollRect
            ? targetScrollRect.top + node.offsetTop - targetScroll.scrollTop
            : node.getBoundingClientRect().top;
        const reorderLine = cardTop + node.offsetHeight * thresholdRatio;
        if (compareY < reorderLine) {
          targetIndex = index;
          break;
        }
      }

      return { targetColumnId, targetIndex };
    },
    [optimisticBoard],
  );

  useEffect(() => {
    calculateTargetRef.current = calculateDropTarget;
  }, [calculateDropTarget]);

  const scheduleDragUpdate = useCallback(() => {
    if (frameRef.current) return;

    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = 0;
      const activeDrag = dragRef.current;
      const calculateTarget = calculateTargetRef.current;
      if (!activeDrag || !calculateTarget) return;

      const point = pointerRef.current;
      const deltaY = point.y - activeDrag.pointerY;
      const directionY = Math.abs(deltaY) > 1.5 ? Math.sign(deltaY) : activeDrag.directionY ?? 1;
      const dragForCalculation = { ...activeDrag, directionY };
      const nextTarget = calculateTarget(point, dragForCalculation);
      const nextDrag = {
        ...activeDrag,
        pointerX: point.x,
        pointerY: point.y,
        directionY,
        ...nextTarget,
      };

      dragRef.current = nextDrag;
      if (dragLayerRef.current) {
        dragLayerRef.current.style.transform = getDragTransform(nextDrag);
      }

      if (
        nextTarget.targetColumnId !== activeDrag.targetColumnId ||
        nextTarget.targetIndex !== activeDrag.targetIndex
      ) {
        setDrag(nextDrag);
      }
    });
  }, []);

  const handleWindowPointerMove = useCallback(
    (event) => {
      event.preventDefault();
      pointerRef.current = { x: event.clientX, y: event.clientY };
      scheduleDragUpdate();
    },
    [scheduleDragUpdate],
  );

  const handleWindowPointerUp = useCallback(() => {
    finishDragRef.current?.(true);
  }, []);

  const handleWindowPointerCancel = useCallback(() => {
    finishDragRef.current?.(false);
  }, []);

  const attachDragListeners = useCallback(() => {
    if (listenersAttachedRef.current) return;

    listenersAttachedRef.current = true;
    window.addEventListener("pointermove", handleWindowPointerMove, { passive: false });
    window.addEventListener("pointerup", handleWindowPointerUp);
    window.addEventListener("pointercancel", handleWindowPointerCancel);
    window.addEventListener("blur", handleWindowPointerCancel);
  }, [handleWindowPointerCancel, handleWindowPointerMove, handleWindowPointerUp]);

  const detachDragListeners = useCallback(() => {
    if (!listenersAttachedRef.current) return;

    listenersAttachedRef.current = false;
    window.removeEventListener("pointermove", handleWindowPointerMove);
    window.removeEventListener("pointerup", handleWindowPointerUp);
    window.removeEventListener("pointercancel", handleWindowPointerCancel);
    window.removeEventListener("blur", handleWindowPointerCancel);
  }, [handleWindowPointerCancel, handleWindowPointerMove, handleWindowPointerUp]);

  const startDragFromPress = useCallback(
    (press, event) => {
      window.clearTimeout(press.timerId);
      pendingPressRef.current = null;
      detachPressListenersRef.current?.();
      releasePressCapture(press);

      const pointerX = event?.clientX ?? press.startX;
      const pointerY = event?.clientY ?? press.startY;
      pointerRef.current = { x: pointerX, y: pointerY };

      const nextDrag = {
        taskId: press.task.id,
        sourceColumnId: press.columnId,
        sourceIndex: press.sourceIndex,
        targetColumnId: press.columnId,
        targetIndex: press.sourceIndex,
        pointerX,
        pointerY,
        directionY: 1,
        offsetX: press.offsetX,
        offsetY: press.offsetY,
        width: press.width,
        height: press.height,
      };

      dragRef.current = nextDrag;
      setDrag(nextDrag);
      document.body.classList.add("is-board-dragging");
      attachDragListeners();
      scheduleDragUpdate();
    },
    [attachDragListeners, scheduleDragUpdate],
  );

  useEffect(() => {
    startDragFromPressRef.current = startDragFromPress;
  }, [startDragFromPress]);

  const handlePressPointerMove = useCallback((event) => {
    const press = pendingPressRef.current;
    if (!press) return;

    press.lastX = event.clientX;
    press.lastY = event.clientY;

    const distance = getPointerDistance(press.startX, press.startY, event.clientX, event.clientY);
    if (distance < DRAG_START_THRESHOLD) return;

    event.preventDefault();
    startDragFromPressRef.current?.(press, event);
  }, []);

  const handlePressPointerUp = useCallback(
    (event) => {
      const press = pendingPressRef.current;
      if (!press) return;

      window.clearTimeout(press.timerId);
      pendingPressRef.current = null;
      detachPressListenersRef.current?.();
      releasePressCapture(press);

      const distance = getPointerDistance(press.startX, press.startY, event.clientX, event.clientY);
      if (distance > LONG_PRESS_MOVE_TOLERANCE) return;

      if (press.selectionMode || selectedTaskIdsRef.current.size > 0) {
        event.preventDefault();
        toggleTaskSelection(press.task.id);
        return;
      }

      openTaskDetail(press.task.id, press.originRect);
    },
    [openTaskDetail, toggleTaskSelection],
  );

  const handlePressPointerCancel = useCallback(() => {
    const press = pendingPressRef.current;
    if (press) {
      window.clearTimeout(press.timerId);
      pendingPressRef.current = null;
      releasePressCapture(press);
    }

    detachPressListenersRef.current?.();
  }, []);

  const attachPressListeners = useCallback(() => {
    if (pressListenersAttachedRef.current) return;

    pressListenersAttachedRef.current = true;
    window.addEventListener("pointermove", handlePressPointerMove, { capture: true, passive: false });
    window.addEventListener("pointerup", handlePressPointerUp, { capture: true });
    window.addEventListener("pointercancel", handlePressPointerCancel, { capture: true });
    window.addEventListener("blur", handlePressPointerCancel);
  }, [handlePressPointerCancel, handlePressPointerMove, handlePressPointerUp]);

  const detachPressListeners = useCallback(() => {
    if (!pressListenersAttachedRef.current) return;

    pressListenersAttachedRef.current = false;
    window.removeEventListener("pointermove", handlePressPointerMove, { capture: true });
    window.removeEventListener("pointerup", handlePressPointerUp, { capture: true });
    window.removeEventListener("pointercancel", handlePressPointerCancel, { capture: true });
    window.removeEventListener("blur", handlePressPointerCancel);
  }, [handlePressPointerCancel, handlePressPointerMove, handlePressPointerUp]);

  useEffect(() => {
    detachPressListenersRef.current = detachPressListeners;
  }, [detachPressListeners]);

  const commitMove = useCallback(
    (move) => {
      runSaveTransition(async () => {
        moveOptimistically(move);
        await fakeSaveMove(move);
        startTransition(() => {
          setBoard((currentBoard) => moveTask(currentBoard, move));
          setLastSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
        });
      });
    },
    [moveOptimistically, runSaveTransition],
  );

  const finishDrag = useCallback(
    (shouldCommit = true) => {
      const activeDrag = dragRef.current;
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }

      dragRef.current = null;
      setDrag(null);
      document.body.classList.remove("is-board-dragging");
      detachDragListeners();

      if (!activeDrag || !shouldCommit) return;

      const sourceColumn = optimisticBoard.columns.find((column) => column.id === activeDrag.sourceColumnId);
      const sourceIndex = sourceColumn?.tasks.findIndex((task) => task.id === activeDrag.taskId) ?? -1;
      const hasMoved =
        activeDrag.targetColumnId !== activeDrag.sourceColumnId || activeDrag.targetIndex !== sourceIndex;

      if (hasMoved) {
        commitMove({
          taskId: activeDrag.taskId,
          fromColumnId: activeDrag.sourceColumnId,
          toColumnId: activeDrag.targetColumnId,
          toIndex: activeDrag.targetIndex,
        });
      }
    },
    [commitMove, detachDragListeners, optimisticBoard],
  );

  useEffect(() => {
    finishDragRef.current = finishDrag;
  }, [finishDrag]);

  useEffect(() => {
    if (!activeDragId) return undefined;

    attachDragListeners();
    return detachDragListeners;
  }, [activeDragId, attachDragListeners, detachDragListeners]);

  useEffect(() => detachDragListeners, [detachDragListeners]);

  useEffect(
    () => () => {
      const press = pendingPressRef.current;
      if (press) {
        window.clearTimeout(press.timerId);
        pendingPressRef.current = null;
      }
      detachPressListeners();
    },
    [detachPressListeners],
  );

  useEffect(() => {
    if (!drag) return undefined;

    let rafId = 0;

    const tick = () => {
      const activeDrag = dragRef.current;
      const boardEl = boardScrollRef.current;
      const point = pointerRef.current;
      let didScroll = false;

      if (activeDrag && boardEl) {
        const boardRect = boardEl.getBoundingClientRect();
        const horizontalDelta = getEdgeDelta(point.x, boardRect.left, boardRect.right, 112, 38);

        if (horizontalDelta !== 0) {
          const previousScrollLeft = boardEl.scrollLeft;
          boardEl.scrollLeft += horizontalDelta;
          didScroll = didScroll || previousScrollLeft !== boardEl.scrollLeft;
        }

        const scrollColumn = columnScrollRefs.current.get(activeDrag.targetColumnId);
        if (scrollColumn) {
          const columnRect = scrollColumn.getBoundingClientRect();
          const verticalDelta = getEdgeDelta(point.y, columnRect.top, columnRect.bottom, 96, 34);

          if (verticalDelta !== 0) {
            const previousScrollTop = scrollColumn.scrollTop;
            scrollColumn.scrollTop += verticalDelta;
            didScroll = didScroll || previousScrollTop !== scrollColumn.scrollTop;
          }
        }
      }

      if (didScroll) {
        scheduleDragUpdate();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(rafId);
  }, [activeDragId, scheduleDragUpdate]);

  const handleTaskPointerDown = useCallback(
    (event, task, columnId) => {
      if (event.button !== 0 || event.target.closest("button, a, input, textarea, [data-no-drag]")) {
        return;
      }

      const card = taskRefs.current.get(task.id) ?? event.currentTarget;
      const rect = card.getBoundingClientRect();
      const sourceColumn = optimisticBoard.columns.find((column) => column.id === columnId);
      const sourceIndex = sourceColumn?.tasks.findIndex((candidate) => candidate.id === task.id) ?? 0;

      handlePressPointerCancel();
      pointerRef.current = { x: event.clientX, y: event.clientY };

      const press = {
        task,
        columnId,
        sourceIndex,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
        width: rect.width,
        height: rect.height,
        originRect: toPlainRect(rect),
        captureNode: card,
        pointerId: event.pointerId,
        selectionMode: selectedTaskIdsRef.current.size > 0,
        timerId: 0,
      };

      if (!press.selectionMode) {
        press.timerId = window.setTimeout(() => {
          const activePress = pendingPressRef.current;
          if (!activePress || activePress.task.id !== task.id) return;

          const distance = getPointerDistance(
            activePress.startX,
            activePress.startY,
            activePress.lastX,
            activePress.lastY,
          );
          if (distance > LONG_PRESS_MOVE_TOLERANCE) return;

          pendingPressRef.current = null;
          detachPressListenersRef.current?.();
          releasePressCapture(activePress);
          selectTask(task.id);
        }, LONG_PRESS_MS);
      }

      pendingPressRef.current = press;
      try {
        card.setPointerCapture?.(event.pointerId);
      } catch {
        // Pointer capture improves intent detection but is not required.
      }
      attachPressListeners();
      event.preventDefault();
    },
    [attachPressListeners, handlePressPointerCancel, optimisticBoard, selectTask],
  );

  const activeTask = drag ? findTask(optimisticBoard, drag.taskId) : null;
  const detailTask = detailView ? findTask(optimisticBoard, detailView.taskId) : null;
  const sourceColumnDrag = useMemo(
    () =>
      drag
        ? {
            taskId: drag.taskId,
            targetColumnId: null,
            targetIndex: -1,
            height: drag.height,
          }
        : null,
    [activeDragId],
  );

  return (
    <div className="app-shell">
      <TopBar />
      <div className="workspace-layout">
        <Rail />
        <Sidebar />
        <main className="main-panel">
          <NotificationBar />
          <BoardHeader isSaving={isSaving} lastSavedAt={lastSavedAt} />
          <BoardToolbar
            selectedCount={selectedCount}
            onBulkCancelled={() => moveSelectedTasks("cancelled")}
            onBulkDelete={deleteSelectedTasks}
            onBulkDone={() => moveSelectedTasks("done")}
            onClearSelection={clearSelection}
          />
          <section className="board-window" ref={boardScrollRef}>
            <div className="board-canvas">
              {optimisticBoard.columns.map((column) => {
                let columnDrag = null;

                if (drag?.targetColumnId === column.id) {
                  columnDrag = drag;
                } else if (drag?.sourceColumnId === column.id) {
                  columnDrag = sourceColumnDrag;
                }

                return (
                  <KanbanColumn
                    key={column.id}
                    column={column}
                    drag={columnDrag}
                    selectedTaskIds={selectedTaskIds}
                    onTaskPointerDown={handleTaskPointerDown}
                    registerColumn={registerColumn}
                    registerColumnScroll={registerColumnScroll}
                    registerTask={registerTask}
                  />
                );
              })}
            </div>
          </section>
          {drag && activeTask ? <DragOverlay drag={drag} layerRef={dragLayerRef} task={activeTask} /> : null}
          {detailView && detailTask ? (
            <TaskDetailModal
              key={detailView.id}
              detail={detailView}
              getTaskRect={getTaskRect}
              onClosed={closeTaskDetail}
              task={detailTask}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}

function TopBar() {
  return (
    <header className="top-bar">
      <div className="browser-actions">
        <PanelLeft size={18} />
        <button className="top-icon" aria-label="Back">
          <ChevronDown size={16} className="rotate-90" />
        </button>
        <button className="top-icon" aria-label="Reload">
          <Clock3 size={16} />
        </button>
      </div>
      <button className="workspace-switcher">
        <span className="workspace-logo">V</span>
        Vina
        <ChevronDown size={13} />
      </button>
      <label className="global-search">
        <Search size={16} />
        <input aria-label="Search" placeholder="Search Ctrl K" />
        <Sparkles size={15} />
      </label>
      <div className="top-actions">
        <button className="top-icon" aria-label="New reminder">
          <CheckCircle2 size={17} />
        </button>
        <button className="top-icon" aria-label="Folders">
          <Folder size={17} />
        </button>
        <span className="avatar mini">م</span>
      </div>
    </header>
  );
}

function Rail() {
  const items = [
    [Home, "Home", true],
    [CalendarDays, "Planner"],
    [Sparkles, "AI"],
    [UsersRound, "Teams"],
    [Grid3X3, "More"],
  ];

  return (
    <nav className="rail" aria-label="Primary">
      <div className="rail-app">
        <span className="workspace-logo rail-logo">V</span>
      </div>
      {items.map(([Icon, label, active]) => (
        <button className={`rail-button ${active ? "active" : ""}`} key={label} title={label}>
          <Icon size={19} />
          <span>{label}</span>
        </button>
      ))}
      <button className="rail-button invite" title="Invite">
        <UserRoundPlus size={19} />
        <span>Invite</span>
      </button>
    </nav>
  );
}

function Sidebar() {
  const channels = ["General - Vina", "seo / web", "Welcome", "چت هم اطلاعیه"];
  const messages = ["ali asghar aghchelou", "Azarakhshi", "Backend Dev", "CEO Soleymani", "ghiasyand", "HAFEZ"];

  return (
    <aside className="sidebar">
      <div className="sidebar-title">
        <strong>Home</strong>
        <button className="new-btn">
          <Plus size={18} />
          <ChevronDown size={13} />
        </button>
      </div>
      <button className="unread-chip">Unread messages</button>
      <section className="sidebar-section">
        <span className="section-label">Channels</span>
        {channels.map((channel, index) => (
          <button className={`sidebar-row ${index === 0 ? "selected" : ""}`} key={channel}>
            <Hash size={15} />
            <span>{channel}</span>
            {index === 3 ? <Lock size={12} /> : null}
          </button>
        ))}
        <button className="sidebar-row muted">
          <Plus size={15} />
          <span>Add Channel</span>
        </button>
      </section>
      <section className="sidebar-section">
        <span className="section-label">Direct Messages</span>
        {messages.map((name, index) => (
          <button className="sidebar-row" key={name}>
            <span className={`avatar dot-${index % 5}`}>{name[0]}</span>
            <span>{name}</span>
          </button>
        ))}
        <button className="sidebar-row muted">
          <Plus size={15} />
          <span>New message</span>
        </button>
      </section>
      <section className="sidebar-section spaces">
        <span className="section-label">Spaces</span>
        <button className="sidebar-row selected">
          <Sparkles size={15} />
          <span>All Tasks - Vina</span>
        </button>
        <button className="sidebar-row">
          <span className="space-icon yellow" />
          <span>Marketing</span>
          <MoreHorizontal size={14} />
          <Plus size={14} />
        </button>
        <button className="sidebar-row indent">
          <Folder size={14} />
          <span>SEO</span>
        </button>
        <button className="sidebar-row indent">
          <Folder size={14} />
          <span>Web</span>
        </button>
        <button className="sidebar-row indent">
          <Wifi size={14} />
          <span>Backend</span>
          <small>21</small>
        </button>
        <button className="sidebar-row indent">
          <Wifi size={14} />
          <span>Frontend</span>
          <small>183</small>
        </button>
      </section>
      <button className="customize-btn">
        <Settings size={14} />
        Customize Sidebar
      </button>
    </aside>
  );
}

function NotificationBar() {
  return (
    <div className="notify-bar">
      <Bell size={17} />
      <strong>ClickUp needs your permission to send notifications</strong>
      <div className="notify-actions">
        <button>Enable</button>
        <button>Remind me</button>
        <button aria-label="Dismiss">×</button>
      </div>
    </div>
  );
}

function BoardHeader({ isSaving, lastSavedAt }) {
  return (
    <header className="board-header">
      <div>
        <div className="crumb">Vina</div>
        <nav className="view-tabs">
          <button>
            <Hash size={15} />
            Channel
          </button>
          <button>
            <List size={15} />
            List
          </button>
          <button>
            <CalendarDays size={15} />
            Calendar
          </button>
          <button className="active">
            <Columns3 size={15} />
            Board
          </button>
          <button>
            <Plus size={16} />
            View
          </button>
        </nav>
      </div>
      <div className="board-header-actions">
        <span className="sync-status">{isSaving ? "Saving..." : `Saved ${lastSavedAt}`}</span>
        <button className="ghost-btn">
          <Link2 size={16} />
        </button>
        <button className="ghost-btn">
          <Bot size={16} />
          Ask AI
        </button>
        <button className="ghost-btn">
          <Share2 size={16} />
          Share
        </button>
      </div>
    </header>
  );
}

function BoardToolbar({ selectedCount, onBulkCancelled, onBulkDelete, onBulkDone, onClearSelection }) {
  if (selectedCount > 0) {
    return (
      <div className="board-toolbar selection-toolbar">
        <button className="ghost-btn selection-close" aria-label="Clear selection" onClick={onClearSelection}>
          <X size={16} />
        </button>
        <span className="selection-count">{selectedCount} selected</span>
        <div className="toolbar-spacer" />
        <button className="bulk-action done" onClick={onBulkDone}>
          <CheckCircle2 size={16} />
          Done
        </button>
        <button className="bulk-action cancelled" onClick={onBulkCancelled}>
          <Circle size={16} />
          Cancelled
        </button>
        <button className="bulk-action danger" onClick={onBulkDelete}>
          <Trash2 size={16} />
          Delete
        </button>
      </div>
    );
  }

  return (
    <div className="board-toolbar">
      <button className="status-view">
        <Sparkles size={15} />
        Status
      </button>
      <button className="ghost-btn">
        <Gauge size={15} />
      </button>
      <div className="toolbar-spacer" />
      <button className="ghost-btn">
        <CheckCircle2 size={15} />
      </button>
      <button className="me-mode">
        <span className="avatar mini">م</span>
        Me mode
      </button>
      <button className="ghost-btn">
        <Search size={15} />
      </button>
      <button className="ghost-btn">
        <Settings size={15} />
      </button>
      <button className="add-task">
        <Plus size={18} />
        Task
        <ChevronDown size={13} />
      </button>
    </div>
  );
}

const KanbanColumn = memo(function KanbanColumn({
  column,
  drag,
  selectedTaskIds,
  onTaskPointerDown,
  registerColumn,
  registerColumnScroll,
  registerTask,
}) {
  const columnNodeRef = useRef(null);
  const tone = STATUS_TONES[column.tone] ?? STATUS_TONES.gray;
  const renderItems = useMemo(() => {
    const withoutDragged = drag ? column.tasks.filter((task) => task.id !== drag.taskId) : column.tasks;
    const items = withoutDragged.map((task) => ({ type: "task", task }));

    if (drag?.targetColumnId === column.id) {
      items.splice(clamp(drag.targetIndex, 0, items.length), 0, {
        type: "placeholder",
        id: `${column.id}-placeholder`,
        height: drag.height,
      });
    }

    return items;
  }, [column.id, column.tasks, drag]);

  useTaskLayoutFlip(columnNodeRef);

  const setColumnNode = useCallback(
    (node) => {
      columnNodeRef.current = node;
      registerColumn(column.id, node);
    },
    [column.id, registerColumn],
  );

  return (
    <section
      className="kanban-column"
      data-column-id={column.id}
      ref={setColumnNode}
      style={{ "--status-surface": tone.surface, "--status-color": tone.badge, "--status-dot": tone.dot }}
    >
      <div className="column-shell">
        <header className="column-header">
          <span className="status-pill">
            <Circle size={14} />
            {column.title}
          </span>
          <span className="column-count">{column.tasks.length}</span>
          <button className="column-icon" aria-label="Column menu">
            <Ellipsis size={17} />
          </button>
          <button className="column-icon" aria-label="Add task">
            <Plus size={17} />
          </button>
        </header>
        <button className="column-add">
          <Plus size={18} />
          Add Task
        </button>
        <div
          className="column-scroll"
          ref={(node) => registerColumnScroll(column.id, node)}
          data-column-id={column.id}
        >
          {renderItems.map((item) =>
            item.type === "placeholder" ? (
              <div
                className="drop-placeholder"
                key={item.id}
                style={{ "--drop-height": `${Math.max(40, item.height)}px` }}
              />
            ) : (
              <TaskCard
                key={item.task.id}
                isSelected={selectedTaskIds.has(item.task.id)}
                task={item.task}
                columnId={column.id}
                onPointerDown={onTaskPointerDown}
                registerTask={registerTask}
              />
            ),
          )}
        </div>
      </div>
    </section>
  );
});

const TaskCard = memo(function TaskCard({ isSelected, task, columnId, onPointerDown, registerTask }) {
  return (
    <article
      className={`task-card ${isSelected ? "selected" : ""}`}
      aria-selected={isSelected}
      data-task-id={task.id}
      ref={(node) => registerTask(task.id, node)}
      onPointerDown={(event) => onPointerDown(event, task, columnId)}
    >
      {isSelected ? (
        <span className="task-selected-mark" aria-hidden="true">
          <CheckCircle2 size={16} />
        </span>
      ) : null}
      {task.hasImage ? <TaskPreview type={task.imageType} /> : null}
      <h3>{task.title}</h3>
      {task.comments ? (
        <div className="task-small-line">
          <List size={14} />
          <span>{task.comments}</span>
        </div>
      ) : null}
      <footer className="task-meta">
        <div className="avatar-stack">
          {task.assignees.slice(0, 3).map((name, index) => (
            <span className={`avatar dot-${index}`} key={name}>
              {name[0]}
            </span>
          ))}
        </div>
        <button className="meta-chip icon-only" aria-label="Due">
          <CalendarDays size={14} />
        </button>
        {task.due ? (
          <span className="meta-chip due">
            <CalendarDays size={13} />
            {task.due}
          </span>
        ) : null}
        {task.priority ? (
          <span className={`meta-chip priority ${task.priority.toLowerCase()}`}>
            <Flag size={14} />
            {task.priority}
          </span>
        ) : (
          <button className="meta-chip icon-only" aria-label="Flag">
            <Flag size={14} />
          </button>
        )}
        <button className="meta-chip icon-only" aria-label="Tags">
          <Tag size={14} />
        </button>
      </footer>
    </article>
  );
});

function TaskPreview({ type }) {
  return (
    <div className={`task-preview ${type}`}>
      <div className="preview-toolbar" />
      <div className="preview-content">
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

function DragOverlay({ drag, layerRef, task }) {
  return (
    <div
      className="drag-layer"
      ref={layerRef}
      style={{ width: drag.width, height: drag.height, transform: getDragTransform(drag) }}
    >
      <TaskCardShell task={task} />
    </div>
  );
}

function getDetailTargetRect() {
  const padding = window.innerWidth < 720 ? 16 : 48;
  const width = Math.min(760, window.innerWidth - padding * 2);
  const height = Math.min(720, window.innerHeight - padding * 2);

  return {
    height,
    left: (window.innerWidth - width) / 2,
    top: (window.innerHeight - height) / 2,
    width,
  };
}

function getDetailMaximizedRect() {
  const margin = window.innerWidth < 720 ? 8 : 18;

  return {
    height: window.innerHeight - margin * 2,
    left: margin,
    top: margin,
    width: window.innerWidth - margin * 2,
  };
}

function createTaskDetailModel(task) {
  const assignee = task.assignees?.[0] || "Mahan Ghamashi";
  const date = task.due || "5/5/2026";
  const priority = task.priority || "Normal";
  const attachmentCount = task.hasImage ? 2 : 1;
  const baseCommentCount = Math.max(task.comments || 0, task.comments ? task.comments : 1);

  return {
    breadcrumbs: ["VINA HOLDING", "GALAXY TURBO", "WEB", "FRONTEND"],
    status: "Pending",
    priority,
    date,
    assignee,
    description:
      task.description ||
      `Screenshot 2026-05-04 180840.png: https://f2nova.ir/uploads/1777905474394-616913725.png\n\nاین عکسای کتگوری ها به جای جعفر، یه چیز دیگه باشه عالی میشه`,
    tags: ["Frontend", "Fix", "Vina"],
    subtasks: [
      {
        id: `${task.id}-sub-1`,
        title: "ساب تسک اول",
        done: false,
        assignee,
        due: date,
      },
    ],
    comments: Array.from({ length: baseCommentCount }, (_, index) => ({
      id: `${task.id}-comment-${index + 1}`,
      author: index === 0 ? "محسن خجسته نژاد" : assignee,
      avatar: index === 0 ? "م" : assignee[0] || "U",
      time: index === 0 ? "JUST NOW" : "2 HOURS AGO",
      body: index === 0 ? "سلام" : "برای این مورد فایل و توضیحات جدید هم بررسی شود.",
      own: index === 0,
    })),
    attachments: Array.from({ length: attachmentCount }, (_, index) => ({
      id: `${task.id}-att-${index + 1}`,
      name: index === 0 ? "Screenshot 2026-05-04 180..." : "Category-blocks-reference.png",
      meta: index === 0 ? "592 KB · 5/4/2026" : "418 KB · 5/4/2026",
      type: index === 0 ? "image" : "file",
    })),
    history: [
      {
        id: `${task.id}-history-1`,
        user: assignee,
        action: "Update",
        time: "May 4, 2026, 06:19:21 PM",
        lines: ['Status set to: Pending', `Start date changed from "May 4, 2026, 03:30:00 AM" to "${date}"`],
      },
      {
        id: `${task.id}-history-2`,
        user: assignee,
        action: "Update",
        time: "May 4, 2026, 06:19:19 PM",
        lines: ["Status set to: Pending", "Start date set to: May 4, 2026, 03:30:00 AM"],
      },
      {
        id: `${task.id}-history-3`,
        user: "System",
        action: "Create",
        time: "May 4, 2026, 06:19:16 PM",
        lines: [`Task created: ${task.title}`],
      },
    ],
  };
}

function TaskDetailContent({
  activeTab,
  comments,
  descriptionDraft,
  detail,
  newSubtaskTitle,
  onAddSubtask,
  onCommentDraftChange,
  onDescriptionChange,
  onNewSubtaskTitleChange,
  onSubmitComment,
  onTabChange,
  onToggleSubtask,
  commentDraft,
  subtasks,
  task,
}) {
  const doneSubtasks = subtasks.filter((subtask) => subtask.done).length;
  const tabs = [
    { id: "details", label: "Details" },
    { id: "subtasks", label: "Subtasks", count: subtasks.length },
    { id: "comments", label: "Comments", count: comments.length },
    { id: "attachments", label: "Attachments", count: detail.attachments.length },
    { id: "history", label: "History", count: detail.history.length },
  ];

  return (
    <div className="task-modal-content">
      <header className="task-modal-header">
        <h2>{task.title}</h2>
        <nav className="task-breadcrumbs" aria-label="Task path">
          {detail.breadcrumbs.map((part) => (
            <span key={part}>
              {part}
              <ChevronRight size={13} />
            </span>
          ))}
          <strong>TASK #{String(task.id).split("-").pop()}</strong>
        </nav>
      </header>

      <section className="task-quick-row">
        <button className="task-status-chip">
          {detail.status}
          <ChevronDown size={14} />
        </button>
        <button className="task-icon-action" aria-label="Toggle milestone">
          <Star size={18} />
        </button>
        <button className="task-priority-chip">
          <Flag size={15} />
          {detail.priority}
          <ChevronDown size={14} />
        </button>
        <span className="task-date-chip">
          <CalendarDays size={15} />
          {detail.date}
        </span>
      </section>

      <section className="task-assignee-panel">
        <p>
          Assigned to <strong>{detail.assignee}</strong>
          {subtasks.length ? <span> · ({Math.round((doneSubtasks / subtasks.length) * 100)}%) {doneSubtasks}/{subtasks.length}</span> : null}
        </p>
        <div className="task-assignee-row">
          <span>ASSIGNEE</span>
          <span className="avatar detail-avatar">{detail.assignee[0]}</span>
          <button className="assignee-add" aria-label="Add assignee">
            <Plus size={18} />
          </button>
        </div>
      </section>

      <nav className="task-detail-tabs" aria-label="Task detail tabs">
        {tabs.map((tab) => (
          <button
            className={activeTab === tab.id ? "active" : ""}
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            type="button"
          >
            {tab.label}
            {typeof tab.count === "number" ? ` (${tab.count})` : ""}
          </button>
        ))}
      </nav>

      <main className="task-modal-body">
        {activeTab === "details" ? (
          <DetailsTab
            descriptionDraft={descriptionDraft}
            onDescriptionChange={onDescriptionChange}
            tags={detail.tags}
          />
        ) : null}
        {activeTab === "subtasks" ? (
          <SubtasksTab
            doneSubtasks={doneSubtasks}
            newSubtaskTitle={newSubtaskTitle}
            onAddSubtask={onAddSubtask}
            onNewSubtaskTitleChange={onNewSubtaskTitleChange}
            onToggleSubtask={onToggleSubtask}
            subtasks={subtasks}
          />
        ) : null}
        {activeTab === "comments" ? (
          <CommentsTab
            commentDraft={commentDraft}
            comments={comments}
            onCommentDraftChange={onCommentDraftChange}
            onSubmitComment={onSubmitComment}
          />
        ) : null}
        {activeTab === "attachments" ? <AttachmentsTab attachments={detail.attachments} /> : null}
        {activeTab === "history" ? <HistoryTab history={detail.history} /> : null}
      </main>
    </div>
  );
}

function DetailsTab({ descriptionDraft, onDescriptionChange, tags }) {
  return (
    <div className="task-tab-pane">
      <section className="detail-card detail-description-card">
        <label>DESCRIPTION</label>
        <textarea
          dir="auto"
          value={descriptionDraft}
          onChange={(event) => onDescriptionChange(event.target.value)}
        />
        <footer>
          <button className="muted-action">
            <Paperclip size={16} />
            Attach
          </button>
          <span />
          <button className="plain-action">Reset</button>
          <button className="primary-action">Save Changes</button>
        </footer>
      </section>
      <section className="detail-card task-tags-card">
        <h3>Tags</h3>
        <div>
          {tags.map((tag) => (
            <span className="task-tag" key={tag}>
              {tag}
            </span>
          ))}
          <button className="tag-add">+ Tag</button>
        </div>
      </section>
    </div>
  );
}

function SubtasksTab({
  doneSubtasks,
  newSubtaskTitle,
  onAddSubtask,
  onNewSubtaskTitleChange,
  onToggleSubtask,
  subtasks,
}) {
  return (
    <section className="detail-card checklist-card">
      <header>
        <h3>Checklist</h3>
        <span>
          {doneSubtasks}/{subtasks.length}
        </span>
      </header>
      <ul>
        {subtasks.map((subtask) => (
          <li key={subtask.id}>
            <button className="subtask-expand" aria-label="Expand subtask">
              <ChevronRight size={17} />
            </button>
            <button
              className={`subtask-check ${subtask.done ? "done" : ""}`}
              onClick={() => onToggleSubtask(subtask.id)}
              type="button"
              aria-label={subtask.done ? "Mark subtask undone" : "Mark subtask done"}
            >
              {subtask.done ? <CheckCircle2 size={20} /> : <Circle size={20} />}
            </button>
            <span className={subtask.done ? "done" : ""}>{subtask.title}</span>
            <button className="row-icon" aria-label="Edit subtask">
              <Pencil size={16} />
            </button>
            <button className="row-icon" aria-label="Delete subtask">
              <Trash2 size={15} />
            </button>
          </li>
        ))}
      </ul>
      <div className="new-subtask-row">
        <Plus size={17} />
        <input
          value={newSubtaskTitle}
          onChange={(event) => onNewSubtaskTitleChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") onAddSubtask();
          }}
          placeholder="New subtask..."
        />
      </div>
      <button className="with-details" type="button" onClick={onAddSubtask}>
        With details (date & assignee)
      </button>
    </section>
  );
}

function CommentsTab({ commentDraft, comments, onCommentDraftChange, onSubmitComment }) {
  return (
    <section className="detail-card comments-card">
      <header>
        <h3>Task Discussion</h3>
      </header>
      <div className="comments-list">
        {comments.map((comment) => (
          <article className={`comment-row ${comment.own ? "own" : ""}`} key={comment.id}>
            <span className="avatar comment-avatar">{comment.avatar}</span>
            <div>
              <div className="comment-meta">
                <strong>{comment.author}</strong>
                <span>{comment.time}</span>
              </div>
              <p>{comment.body}</p>
              <footer>
                <button>...</button>
                <button>
                  <Reply size={13} />
                  Reply
                </button>
              </footer>
            </div>
          </article>
        ))}
      </div>
      <form
        className="comment-composer"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmitComment();
        }}
      >
        <textarea
          dir="auto"
          value={commentDraft}
          onChange={(event) => onCommentDraftChange(event.target.value)}
          placeholder="Write a comment..."
        />
        <button className="composer-upload" type="button" aria-label="Attach to comment">
          <Paperclip size={17} />
        </button>
        <button className="composer-send" type="submit" aria-label="Send comment">
          <Send size={17} />
        </button>
      </form>
    </section>
  );
}

function AttachmentsTab({ attachments }) {
  return (
    <div className="task-tab-pane">
      <div className="attachments-grid">
        {attachments.map((attachment) => (
          <button className="attachment-card" key={attachment.id} type="button">
            <span>
              {attachment.type === "image" ? <Upload size={25} /> : <FileText size={25} />}
            </span>
            <strong>{attachment.name}</strong>
            <small>{attachment.meta}</small>
          </button>
        ))}
        <button className="attachment-dropzone" type="button">
          <Upload size={24} />
          <strong>Add Attachment</strong>
          <small>or drag and drop</small>
        </button>
      </div>
    </div>
  );
}

function HistoryTab({ history }) {
  return (
    <section className="detail-card history-card">
      <p>All changes to this task with date, time and user. This section is read-only.</p>
      <ul>
        {history.map((entry) => (
          <li key={entry.id}>
            <History size={17} />
            <div>
              <header>
                <strong>{entry.user}</strong>
                <span>{entry.action}</span>
              </header>
              <time>{entry.time}</time>
              <ul>
                {entry.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TaskDetailModal({ detail, getTaskRect, onClosed, task }) {
  const backdropRef = useRef(null);
  const panelRef = useRef(null);
  const closeStartedRef = useRef(false);
  const openStartTimerRef = useRef(0);
  const settleTimerRef = useRef(0);
  const detailModel = useMemo(() => createTaskDetailModel(task), [task]);
  const [contentRect, setContentRect] = useState(() => getDetailTargetRect());
  const [frameRect, setFrameRect] = useState(() => detail.originRect);
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isSettled, setIsSettled] = useState(false);
  const [activeTab, setActiveTab] = useState("details");
  const [descriptionDraft, setDescriptionDraft] = useState(detailModel.description);
  const [subtasks, setSubtasks] = useState(detailModel.subtasks);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [comments, setComments] = useState(detailModel.comments);
  const [commentDraft, setCommentDraft] = useState("");
  const titleGutter = contentRect.width < 720 ? 68 : 104;
  const titleInlinePadding = 32;
  const morphTitleInset = 11;
  const panelStyle = {
    "--detail-content-height": `${contentRect.height}px`,
    "--detail-content-width": `${contentRect.width}px`,
    "--detail-title-gutter": `${titleGutter}px`,
    "--detail-title-left": `${titleInlinePadding + titleGutter}px`,
    "--detail-title-width": `${Math.max(220, contentRect.width - titleInlinePadding * 2 - titleGutter * 2)}px`,
    "--morph-start-left": `${morphTitleInset}px`,
    "--morph-start-top": `${morphTitleInset}px`,
    "--morph-start-width": `${Math.max(80, frameRect.width - morphTitleInset * 2)}px`,
    height: `${frameRect.height}px`,
    left: `${frameRect.left}px`,
    top: `${frameRect.top}px`,
    width: `${frameRect.width}px`,
  };

  const addSubtask = useCallback(() => {
    const title = newSubtaskTitle.trim();
    if (!title) return;

    setSubtasks((current) => [
      ...current,
      {
        id: `${task.id}-sub-${Date.now()}`,
        title,
        done: false,
        assignee: detailModel.assignee,
        due: detailModel.date,
      },
    ]);
    setNewSubtaskTitle("");
  }, [detailModel.assignee, detailModel.date, newSubtaskTitle, task.id]);

  const toggleSubtask = useCallback((subtaskId) => {
    setSubtasks((current) =>
      current.map((subtask) => (subtask.id === subtaskId ? { ...subtask, done: !subtask.done } : subtask)),
    );
  }, []);

  const submitComment = useCallback(() => {
    const body = commentDraft.trim();
    if (!body) return;

    setComments((current) => [
      ...current,
      {
        id: `${task.id}-comment-${Date.now()}`,
        author: "You",
        avatar: "Y",
        time: "JUST NOW",
        body,
        own: true,
      },
    ]);
    setCommentDraft("");
  }, [commentDraft, task.id]);

  const toggleMaximized = useCallback(() => {
    if (closeStartedRef.current) return;

    const panel = panelRef.current;
    if (!panel) return;

    const nextIsMaximized = !isMaximized;
    const nextRect = nextIsMaximized ? getDetailMaximizedRect() : getDetailTargetRect();
    window.clearTimeout(settleTimerRef.current);
    setContentRect(nextRect);
    setFrameRect(nextRect);
    panel.style.transition =
      "left 200ms ease, top 200ms ease, width 200ms ease, height 200ms ease, border-radius 200ms ease, box-shadow 200ms ease";
    panel.style.borderRadius = nextIsMaximized ? "10px" : "12px";
    setIsMaximized(nextIsMaximized);
  }, [isMaximized]);

  const closeDetail = useCallback(() => {
    if (closeStartedRef.current) return;
    closeStartedRef.current = true;

    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    if (!panel || !backdrop) {
      onClosed();
      return;
    }

    const targetRect = getTaskRect(detail.taskId, detail.originRect);
    window.clearTimeout(openStartTimerRef.current);
    setIsOpen(false);
    setIsClosing(true);
    setIsSettled(false);
    setFrameRect(targetRect);
    window.clearTimeout(settleTimerRef.current);
    backdrop.style.transition = "opacity 180ms ease";
    backdrop.style.opacity = "0";

    window.setTimeout(onClosed, 280);
  }, [detail.originRect, detail.taskId, getTaskRect, onClosed]);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    if (!panel || !backdrop) return undefined;

    const targetRect = getDetailTargetRect();
    const panelEase = "cubic-bezier(0.22, 1, 0.36, 1)";
    closeStartedRef.current = false;
    setFrameRect(detail.originRect);
    setContentRect(targetRect);
    setIsOpen(false);
    setIsClosing(false);
    setIsSettled(false);
    window.clearTimeout(openStartTimerRef.current);
    window.clearTimeout(settleTimerRef.current);
    backdrop.style.transition = "none";
    backdrop.style.opacity = "0";

    panel.getBoundingClientRect();
    const openTimerId = window.setTimeout(() => {
      if (closeStartedRef.current) return;

      backdrop.style.transition = `opacity 150ms ${panelEase}`;
      setFrameRect(targetRect);
      setIsOpen(true);
      backdrop.style.opacity = "1";
    }, 16);
    openStartTimerRef.current = openTimerId;

    return () => {
      window.clearTimeout(openTimerId);
      if (openStartTimerRef.current === openTimerId) {
        openStartTimerRef.current = 0;
      }
    };
  }, [detail.id, detail.originRect]);

  useEffect(() => {
    if (!isOpen || isClosing) return undefined;

    const backdrop = backdropRef.current;
    window.clearTimeout(settleTimerRef.current);

    const settleTimerId = window.setTimeout(() => {
      setIsSettled(true);
      if (backdrop) {
        backdrop.style.transition = "none";
        backdrop.style.opacity = "1";
      }
    }, 150);
    settleTimerRef.current = settleTimerId;

    return () => {
      window.clearTimeout(settleTimerId);
      if (settleTimerRef.current === settleTimerId) {
        settleTimerRef.current = 0;
      }
    };
  }, [isClosing, isOpen]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeDetail();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeDetail]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div className="task-detail-layer" role="presentation">
      <div className="task-detail-backdrop" ref={backdropRef} onClick={closeDetail} />
      <article
        aria-modal="true"
        className={`task-detail-panel ${isOpen ? "open" : ""} ${isClosing ? "closing" : ""} ${
          isSettled ? "settled" : ""
        }`}
        ref={panelRef}
        role="dialog"
        style={panelStyle}
      >
        <button
          className="detail-window-btn detail-maximize"
          aria-label={isMaximized ? "Restore task" : "Maximize task"}
          onClick={toggleMaximized}
        >
          {isMaximized ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
        </button>
        <button className="detail-close" aria-label="Close task" onClick={closeDetail}>
          <X size={18} />
        </button>
        <div
          className="detail-scroll detail-scroll--content"
        >
          <div className="detail-morph-layer" aria-hidden={isSettled && !isClosing}>
            <h2 className="detail-morph-title">{task.title}</h2>
          </div>
          <div className="detail-content-layer" aria-hidden={!isSettled || isClosing}>
            <TaskDetailContent
              activeTab={activeTab}
              commentDraft={commentDraft}
              comments={comments}
              descriptionDraft={descriptionDraft}
              detail={detailModel}
              newSubtaskTitle={newSubtaskTitle}
              onAddSubtask={addSubtask}
              onCommentDraftChange={setCommentDraft}
              onDescriptionChange={setDescriptionDraft}
              onNewSubtaskTitleChange={setNewSubtaskTitle}
              onSubmitComment={submitComment}
              onTabChange={setActiveTab}
              onToggleSubtask={toggleSubtask}
              subtasks={subtasks}
              task={task}
            />
          </div>
        </div>
      </article>
    </div>
  );
}

function TaskCardShell({ task }) {
  return (
    <article className="task-card overlay-card">
      {task.hasImage ? <TaskPreview type={task.imageType} /> : null}
      <h3>{task.title}</h3>
      {task.comments ? (
        <div className="task-small-line">
          <List size={14} />
          <span>{task.comments}</span>
        </div>
      ) : null}
      <footer className="task-meta">
        <div className="avatar-stack">
          {task.assignees.slice(0, 3).map((name, index) => (
            <span className={`avatar dot-${index}`} key={name}>
              {name[0]}
            </span>
          ))}
        </div>
        <span className="meta-chip icon-only">
          <CalendarDays size={14} />
        </span>
        {task.due ? (
          <span className="meta-chip due">
            <CalendarDays size={13} />
            {task.due}
          </span>
        ) : null}
        {task.priority ? (
          <span className={`meta-chip priority ${task.priority.toLowerCase()}`}>
            <Flag size={14} />
            {task.priority}
          </span>
        ) : (
          <span className="meta-chip icon-only">
            <Flag size={14} />
          </span>
        )}
        <span className="meta-chip icon-only">
          <Paperclip size={14} />
        </span>
      </footer>
    </article>
  );
}

export default App;
