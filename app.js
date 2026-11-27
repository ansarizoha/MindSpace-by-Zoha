(() => {
  'use strict';

  // =========================================================================
  // Constants & Storage Keys
  // =========================================================================
  const MODES = {
    focus: {
      label: 'Focus',
      minutes: 25,
      seconds: 25 * 60,
      isBreak: false,
      completeMessage: 'Focus session complete! Time for a break.',
    },
    shortBreak: {
      label: 'Short Break',
      minutes: 5,
      seconds: 5 * 60,
      isBreak: true,
      completeMessage: 'Short break complete! Ready to focus again?',
    },
    longBreak: {
      label: 'Long Break',
      minutes: 15,
      seconds: 15 * 60,
      isBreak: true,
      completeMessage: 'Long break complete! Ready for the next study block?',
    },
  };

  const STORAGE_KEYS = {
    tasks: 'studypulse_tasks',
    activeTaskId: 'studypulse_active_task_id',
    stats: 'studypulse_daily_stats',
    theme: 'studypulse_theme',
    muted: 'studypulse_muted',
  };

  const RING_RADIUS = 106;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  // =========================================================================
  // Safe Storage Helpers
  // =========================================================================
  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota or privacy-mode storage errors
    }
  }

  function getTodayKey() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function formatDisplayDate() {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }

  function loadDailyStats() {
    const today = getTodayKey();
    const stored = readStorage(STORAGE_KEYS.stats, null);
    if (stored && stored.date === today) {
      return {
        date: today,
        completedSessions: Number(stored.completedSessions) || 0,
        totalMinutes: Number(stored.totalMinutes) || 0,
      };
    }
    return { date: today, completedSessions: 0, totalMinutes: 0 };
  }

  function loadTasks() {
    const stored = readStorage(STORAGE_KEYS.tasks, []);
    if (!Array.isArray(stored)) return [];
    return stored.filter(
      (task) => task && typeof task.id === 'string' && typeof task.title === 'string'
    );
  }

  // =========================================================================
  // Application State
  // =========================================================================
  const state = {
    mode: 'focus',
    remainingSeconds: MODES.focus.seconds,
    isRunning: false,
    endTimestamp: null,
    intervalId: null,
    tasks: loadTasks(),
    activeTaskId: readStorage(STORAGE_KEYS.activeTaskId, null),
    stats: loadDailyStats(),
    muted: Boolean(readStorage(STORAGE_KEYS.muted, false)),
  };

  // Validate activeTaskId still exists in loaded tasks
  if (state.activeTaskId && !state.tasks.some((t) => t.id === state.activeTaskId)) {
    state.activeTaskId = null;
    writeStorage(STORAGE_KEYS.activeTaskId, null);
  }

  // =========================================================================
  // DOM References
  // =========================================================================
  const dom = {
    todayDate: document.getElementById('today-date'),
    completedSessions: document.getElementById('completed-sessions'),
    totalMinutes: document.getElementById('total-minutes'),
    soundToggle: document.getElementById('sound-toggle'),
    themeToggle: document.getElementById('theme-toggle'),
    alertBanner: document.getElementById('alert-banner'),
    alertMessage: document.getElementById('alert-message'),
    alertDismiss: document.getElementById('alert-dismiss'),
    timerCard: document.querySelector('.timer-card'),
    modeTabs: Array.from(document.querySelectorAll('.mode-tab')),
    ringWrapper: document.getElementById('ring-wrapper'),
    ringProgress: document.getElementById('ring-progress'),
    modeBadge: document.getElementById('mode-badge'),
    timerDisplay: document.getElementById('timer-display'),
    timerStatus: document.getElementById('timer-status'),
    activeTaskBanner: document.getElementById('active-task-banner'),
    activeTaskName: document.getElementById('active-task-name'),
    startPauseBtn: document.getElementById('start-pause-btn'),
    resetBtn: document.getElementById('reset-btn'),
    taskForm: document.getElementById('task-form'),
    taskInput: document.getElementById('task-input'),
    taskList: document.getElementById('task-list'),
    tasksCount: document.getElementById('tasks-count'),
    clearCompletedBtn: document.getElementById('clear-completed-btn'),
    emptyTasks: document.getElementById('empty-tasks'),
  };

  // Initialize SVG progress ring geometry
  dom.ringProgress.style.strokeDasharray = `${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`;

  // =========================================================================
  // Web Audio API Synthesized Chime
  // =========================================================================
  let audioCtx = null;

  function ensureAudioContext() {
    if (state.muted) return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playGentleChime() {
    if (state.muted) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Soft ascending triad (C5 -> E5 -> G5) with exponential decay
    const notes = [
      { freq: 523.25, start: 0, duration: 0.7 },
      { freq: 659.25, start: 0.16, duration: 0.75 },
      { freq: 783.99, start: 0.34, duration: 1.0 },
    ];

    notes.forEach(({ freq, start, duration }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + start);

      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(0.16, now + start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + start);
      osc.stop(now + start + duration + 0.05);
    });
  }

  // =========================================================================
  // Theme & Sound Controls
  // =========================================================================
  function getCurrentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function renderThemeButton() {
    const isDark = getCurrentTheme() === 'dark';
    dom.themeToggle.setAttribute('aria-pressed', String(isDark));
    dom.themeToggle.setAttribute(
      'aria-label',
      isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );
  }

  function toggleTheme() {
    const next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, next);
    } catch {
      // Ignore storage errors
    }
    renderThemeButton();
  }

  function renderSoundButton() {
    dom.soundToggle.setAttribute('aria-pressed', String(state.muted));
    dom.soundToggle.setAttribute(
      'aria-label',
      state.muted ? 'Unmute notification chime' : 'Mute notification chime'
    );
  }

  function toggleSound() {
    state.muted = !state.muted;
    writeStorage(STORAGE_KEYS.muted, state.muted);
    renderSoundButton();
    if (!state.muted) {
      ensureAudioContext();
    }
  }

  // =========================================================================
  // Timer Formatting & Rendering
  // =========================================================================
  function formatTime(totalSeconds) {
    const clamped = Math.max(0, Math.floor(totalSeconds));
    const minutes = String(Math.floor(clamped / 60)).padStart(2, '0');
    const seconds = String(clamped % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
  }

  function renderTimer() {
    const modeInfo = MODES[state.mode];
    const formatted = formatTime(state.remainingSeconds);

    dom.timerDisplay.textContent = formatted;
    dom.modeBadge.textContent = modeInfo.label;
    dom.timerCard.classList.toggle('is-break', modeInfo.isBreak);

    // Update browser tab title dynamically
    document.title = `${formatted} — ${modeInfo.label} | StudyPulse`;

    // Update SVG progress ring
    const fraction = Math.max(0, Math.min(1, state.remainingSeconds / modeInfo.seconds));
    const offset = RING_CIRCUMFERENCE * (1 - fraction);
    dom.ringProgress.style.strokeDashoffset = String(offset);

    // Update controls and status text
    dom.startPauseBtn.textContent = state.isRunning ? 'Pause' : 'Start';
    if (state.isRunning) {
      dom.timerStatus.textContent = modeInfo.isBreak ? 'Break in progress' : 'Stay focused';
    } else if (state.remainingSeconds === modeInfo.seconds) {
      dom.timerStatus.textContent = modeInfo.isBreak ? 'Ready for a break' : 'Ready to focus';
    } else if (state.remainingSeconds === 0) {
      dom.timerStatus.textContent = 'Session complete';
    } else {
      dom.timerStatus.textContent = 'Paused';
    }

    // Update mode tabs
    dom.modeTabs.forEach((tab) => {
      const isSelected = tab.dataset.mode === state.mode;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });
  }

  // =========================================================================
  // Daily Progress Rendering & Updates
  // =========================================================================
  function syncDailyStatsDate() {
    const today = getTodayKey();
    if (state.stats.date !== today) {
      state.stats = { date: today, completedSessions: 0, totalMinutes: 0 };
      writeStorage(STORAGE_KEYS.stats, state.stats);
    }
  }

  function renderStats() {
    syncDailyStatsDate();
    dom.todayDate.textContent = formatDisplayDate();
    dom.completedSessions.textContent = String(state.stats.completedSessions);
    dom.totalMinutes.textContent = `${state.stats.totalMinutes} min`;
  }

  function recordCompletedFocusSession() {
    syncDailyStatsDate();
    state.stats.completedSessions += 1;
    state.stats.totalMinutes += MODES.focus.minutes;
    writeStorage(STORAGE_KEYS.stats, state.stats);
    renderStats();
  }

  // =========================================================================
  // Visual Alert Banner
  // =========================================================================
  function showAlert(message) {
    dom.alertMessage.textContent = message;
    dom.alertBanner.hidden = false;
    dom.ringWrapper.classList.remove('is-complete');
    // Trigger reflow to restart ring pulse animation
    void dom.ringWrapper.offsetWidth;
    dom.ringWrapper.classList.add('is-complete');
  }

  function dismissAlert() {
    dom.alertBanner.hidden = true;
    dom.ringWrapper.classList.remove('is-complete');
  }

  // =========================================================================
  // Timer Engine (Drift-Free via Wall Clock Timestamp)
  // =========================================================================
  function stopInterval() {
    if (state.intervalId !== null) {
      clearInterval(state.intervalId);
      state.intervalId = null;
    }
  }

  function handleTimerComplete() {
    stopInterval();
    state.isRunning = false;
    state.endTimestamp = null;
    state.remainingSeconds = 0;

    if (state.mode === 'focus') {
      recordCompletedFocusSession();
    }

    renderTimer();
    playGentleChime();
    showAlert(MODES[state.mode].completeMessage);
  }

  function tickTimer() {
    if (!state.isRunning || state.endTimestamp === null) return;
    const msLeft = state.endTimestamp - Date.now();
    const secsLeft = Math.max(0, Math.ceil(msLeft / 1000));

    if (secsLeft <= 0) {
      handleTimerComplete();
      return;
    }

    if (secsLeft !== state.remainingSeconds) {
      state.remainingSeconds = secsLeft;
      renderTimer();
    }
  }

  function startTimer() {
    if (state.isRunning) return;
    ensureAudioContext();
    dismissAlert();

    // If timer already finished at 00:00, reset to current mode duration before starting
    if (state.remainingSeconds <= 0) {
      state.remainingSeconds = MODES[state.mode].seconds;
    }

    state.isRunning = true;
    state.endTimestamp = Date.now() + state.remainingSeconds * 1000;
    stopInterval();
    state.intervalId = setInterval(tickTimer, 250);
    renderTimer();
  }

  function pauseTimer() {
    if (!state.isRunning) return;
    tickTimer();
    stopInterval();
    state.isRunning = false;
    state.endTimestamp = null;
    renderTimer();
  }

  function toggleTimer() {
    if (state.isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  }

  function resetTimer() {
    stopInterval();
    state.isRunning = false;
    state.endTimestamp = null;
    state.remainingSeconds = MODES[state.mode].seconds;
    dismissAlert();
    renderTimer();
  }

  function switchMode(newMode) {
    if (!MODES[newMode] || newMode === state.mode) return;
    stopInterval();
    state.mode = newMode;
    state.isRunning = false;
    state.endTimestamp = null;
    state.remainingSeconds = MODES[newMode].seconds;
    dismissAlert();
    renderTimer();
  }

  // =========================================================================
  // Session Task List CRUD & Active Focus Task
  // =========================================================================
  function saveTasks() {
    writeStorage(STORAGE_KEYS.tasks, state.tasks);
    writeStorage(STORAGE_KEYS.activeTaskId, state.activeTaskId);
  }

  function createTaskId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function addTask(title) {
    const trimmed = title.trim();
    if (!trimmed) return;

    const newTask = {
      id: createTaskId(),
      title: trimmed,
      completed: false,
      createdAt: Date.now(),
    };

    state.tasks.push(newTask);
    // Automatically set as active if none is currently active
    if (!state.activeTaskId) {
      state.activeTaskId = newTask.id;
    }

    saveTasks();
    renderTasks();
  }

  function setActiveTask(id) {
    state.activeTaskId = state.activeTaskId === id ? null : id;
    saveTasks();
    renderTasks();
  }

  function toggleTaskCompleted(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }

  function deleteTask(id) {
    state.tasks = state.tasks.filter((t) => t.id !== id);
    if (state.activeTaskId === id) {
      state.activeTaskId = null;
    }
    saveTasks();
    renderTasks();
  }

  function clearCompletedTasks() {
    const hadCompleted = state.tasks.some((t) => t.completed);
    if (!hadCompleted) return;
    state.tasks = state.tasks.filter((t) => !t.completed);
    if (state.activeTaskId && !state.tasks.some((t) => t.id === state.activeTaskId)) {
      state.activeTaskId = null;
    }
    saveTasks();
    renderTasks();
  }

  function renderActiveTaskBanner() {
    const activeTask = state.tasks.find((t) => t.id === state.activeTaskId);
    if (activeTask) {
      dom.activeTaskBanner.classList.add('has-task');
      dom.activeTaskName.textContent = activeTask.completed
        ? `${activeTask.title} (Completed)`
        : activeTask.title;
    } else {
      dom.activeTaskBanner.classList.remove('has-task');
      dom.activeTaskName.textContent = "No task selected — pick one from Today's Tasks";
    }
  }

  function buildCheckIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '3');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    polyline.setAttribute('points', '20 6 9 17 4 12');
    svg.appendChild(polyline);
    return svg;
  }

  function buildDeleteIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line1.setAttribute('x1', '18');
    line1.setAttribute('y1', '6');
    line1.setAttribute('x2', '6');
    line1.setAttribute('y2', '18');

    const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line2.setAttribute('x1', '6');
    line2.setAttribute('y1', '6');
    line2.setAttribute('x2', '18');
    line2.setAttribute('y2', '18');

    svg.appendChild(line1);
    svg.appendChild(line2);
    return svg;
  }

  function renderTasks() {
    dom.taskList.replaceChildren();

    const remainingCount = state.tasks.filter((t) => !t.completed).length;
    const completedCount = state.tasks.length - remainingCount;

    dom.tasksCount.textContent =
      remainingCount === 1 ? '1 task remaining' : `${remainingCount} tasks remaining`;
    dom.clearCompletedBtn.hidden = completedCount === 0;
    dom.emptyTasks.hidden = state.tasks.length > 0;

    state.tasks.forEach((task) => {
      const isActive = task.id === state.activeTaskId;

      const li = document.createElement('li');
      li.className = 'task-item';
      if (isActive) li.classList.add('is-active');
      if (task.completed) li.classList.add('is-completed');
      li.dataset.taskId = task.id;

      // Completion checkbox button
      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'task-check-btn';
      checkBtn.setAttribute(
        'aria-label',
        task.completed ? `Mark "${task.title}" as incomplete` : `Mark "${task.title}" as completed`
      );
      checkBtn.setAttribute('aria-pressed', String(task.completed));
      if (task.completed) {
        checkBtn.appendChild(buildCheckIcon());
      }
      checkBtn.addEventListener('click', () => toggleTaskCompleted(task.id));

      // Task title button (click to set Active Focus Task)
      const selectBtn = document.createElement('button');
      selectBtn.type = 'button';
      selectBtn.className = 'task-select-btn';
      selectBtn.setAttribute(
        'aria-label',
        isActive ? `Deselect "${task.title}" as active focus task` : `Focus on "${task.title}"`
      );
      selectBtn.setAttribute('aria-pressed', String(isActive));

      const titleSpan = document.createElement('span');
      titleSpan.className = 'task-title';
      titleSpan.textContent = task.title;
      selectBtn.appendChild(titleSpan);

      if (isActive) {
        const activePill = document.createElement('span');
        activePill.className = 'task-active-pill';
        activePill.textContent = 'Active';
        selectBtn.appendChild(activePill);
      }
      selectBtn.addEventListener('click', () => setActiveTask(task.id));

      // Delete button
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'task-delete-btn';
      deleteBtn.setAttribute('aria-label', `Delete task "${task.title}"`);
      deleteBtn.appendChild(buildDeleteIcon());
      deleteBtn.addEventListener('click', () => deleteTask(task.id));

      li.appendChild(checkBtn);
      li.appendChild(selectBtn);
      li.appendChild(deleteBtn);
      dom.taskList.appendChild(li);
    });

    renderActiveTaskBanner();
  }

  // =========================================================================
  // Event Listeners & Keyboard Shortcuts
  // =========================================================================
  dom.modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      switchMode(tab.dataset.mode);
    });
  });

  dom.startPauseBtn.addEventListener('click', toggleTimer);
  dom.resetBtn.addEventListener('click', resetTimer);
  dom.themeToggle.addEventListener('click', toggleTheme);
  dom.soundToggle.addEventListener('click', toggleSound);
  dom.alertDismiss.addEventListener('click', dismissAlert);
  dom.clearCompletedBtn.addEventListener('click', clearCompletedTasks);

  dom.taskForm.addEventListener('submit', (event) => {
    event.preventDefault();
    addTask(dom.taskInput.value);
    dom.taskInput.value = '';
    dom.taskInput.focus();
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && state.isRunning) {
      tickTimer();
    }
    if (!document.hidden) {
      renderStats();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const target = event.target;
    const isTypingField =
      target instanceof HTMLElement &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable);

    if (isTypingField) return;

    if (event.code === 'Space') {
      // Prevent native button click or page scroll so Spacebar toggles timer cleanly once
      event.preventDefault();
      toggleTimer();
    } else if (event.key === 'r' || event.key === 'R') {
      event.preventDefault();
      resetTimer();
    }
  });

  // =========================================================================
  // Initial Render
  // =========================================================================
  renderThemeButton();
  renderSoundButton();
  renderStats();
  renderTimer();
  renderTasks();
})();
