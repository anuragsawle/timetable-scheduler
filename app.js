// Constants
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

function getShortDayName(day) {
  const mapping = {
    "Monday": "Mon",
    "Tuesday": "Tue",
    "Wednesday": "Wed",
    "Thursday": "Thu",
    "Friday": "Fri",
    "Saturday": "Sat"
  };
  return mapping[day] || day;
}

function formatSubjectDisplayName(subject) {
  if (subject && subject.toLowerCase() === "mathematics") {
    return "Maths";
  }
  return subject;
}

const CLASS_LIST = [
  "6-A", "6-B", "7-A", "7-B", "8-A", "8-B", "9-A", "9-B", "10-A", "10-B",
  "11-PCM", "11-PCB", "11-Arts", "11-Commerce",
  "12-PCM", "12-PCB", "12-Arts", "12-Commerce"
];

const DEFAULT_TEACHERS = [
  "Bikas Sen (PGT Geo)",
  "Ashish Kumar dhull (PGT Chem)",
  "Vivek shrotriya (PGT Phys)",
  "Bhuvnesh Kumar (PGT Hindi)",
  "Shubham Chandra (PGT Hist)",
  "Vijay Kumar Rana (PGT Acc/BS)",
  "Govin khatri (PGT Econ)",
  "Rakesh Kumar Yadav (PGT Maths)",
  "Anurag Sawle (PGT CS)",
  "Rajnish Kumar (PGT Skt)",
  "Mukesh Meena (PGT Bio)",
  "Aradhna pathak (TGT Hindi)",
  "Chetana (TGT Hindi)",
  "Mahima (TGT SST)",
  "Pratima (TGT SST)",
  "Kailashpati (TGT Maths)",
  "Atul Shrivastava (TGT Maths)",
  "Neelam (TGT Sci)",
  "Rinku (TGT Sci)",
  "Ravi (TGT Skt)",
  "Jaganmay (TGT Skt)",
  "Seema yadav (TGT Eng)",
  "Pandrinath (TGT Eng)",
  "Nidhi Shrivastava (TGT Arts)",
  "Roshni paliya (TGT Music)",
  "Anuja kanungo (PET)",
  "Priyanka (Librarian)",
  "Balwant (PGT Eng)"
];

const DEFAULT_SUBJECTS = [
  "Geography", "Chemistry", "Physics", "Hindi", "History", 
  "Accountancy", "Business Studies", "Economics", "Mathematics", 
  "Computer Science", "Sanskrit", "Biology", "SST", "Science", 
  "English", "Arts", "Music", "Physical Education", "Library"
];

// App State
let state = {
  classes: [...CLASS_LIST],
  teachers: [...DEFAULT_TEACHERS],
  subjects: [...DEFAULT_SUBJECTS],
  timetable: {},          // Schema: { classId: { day: { period: [ { subject, teacher }, ... ] } } }
  teacherSettings: {},   // Schema: { teacherName: { maxLoad: Number } }
  ignoredConflicts: [],  // Keys of conflicts ignored by user
  conflicts: []          // Cached active conflicts
};

// UI Selectors
const selectClass = document.getElementById("select-class");
const selectTeacherView = document.getElementById("select-teacher-view");
const classSelectContainer = document.getElementById("class-select-container");
const teacherSelectContainer = document.getElementById("teacher-select-container");
const viewTitle = document.getElementById("view-title");
const viewSubtitle = document.getElementById("view-subtitle");
const modeClass = document.getElementById("mode-class");
const modeTeacher = document.getElementById("mode-teacher");
const timetableTable = document.getElementById("timetable-table");
const timetableBody = document.getElementById("timetable-body");
const conflictsList = document.getElementById("conflicts-list");
const clashBadge = document.getElementById("clash-badge");
const ignoredConflictsList = document.getElementById("ignored-conflicts-list");
const ignoredClashBadge = document.getElementById("ignored-clash-badge");
const teacherLoadList = document.getElementById("teacher-load-list");
const subjectTagList = document.getElementById("subject-tag-list");
const classSubjectLoadPanel = document.getElementById("class-subject-load-panel");
const classSubjectLoadList = document.getElementById("class-subject-load-list");

// AI Assistant Selectors
const btnAiResolveAll = document.getElementById("btn-ai-resolve-all");
const aiResolverModal = document.getElementById("ai-resolver-modal");
const aiModalClose = document.getElementById("ai-modal-close");
const btnAiModalClose = document.getElementById("btn-ai-modal-close");
const aiProviderSelect = document.getElementById("ai-provider-select");
const geminiSettingsGroup = document.getElementById("gemini-settings-group");
const geminiApiKeyInput = document.getElementById("gemini-api-key");
const geminiModelSelect = document.getElementById("gemini-model-select");
const aiConflictSelect = document.getElementById("ai-conflict-select");
const aiGuidelinesInput = document.getElementById("ai-guidelines");
const btnAiGenerate = document.getElementById("btn-ai-generate");
const aiLoaderContainer = document.getElementById("ai-loader-container");
const aiLoaderText = document.getElementById("ai-loader-text");
const aiSolutionsContainer = document.getElementById("ai-solutions-container");
const aiSolutionsList = document.getElementById("ai-solutions-list");

// Modal Selectors
const editModal = document.getElementById("edit-modal");
const modalTitle = document.getElementById("modal-title");
const modalDesc = document.getElementById("modal-desc");
const modalEntriesList = document.getElementById("modal-entries-list");
const btnSelectAllDays = document.getElementById("btn-select-all-days");
const modalSelectSubject = document.getElementById("modal-select-subject");
const modalSelectTeacher = document.getElementById("modal-select-teacher");
const btnAddEntryConfirm = document.getElementById("btn-add-entry-confirm");
const btnModalClose = document.getElementById("btn-modal-close");
const modalClose = document.getElementById("modal-close");
const modalCombineGroup = document.getElementById("modal-combine-group");
const modalCombineCheckboxes = document.getElementById("modal-combine-checkboxes");

// Prompt Modal Selectors
const promptModal = document.getElementById("prompt-modal");
const promptModalTitle = document.getElementById("prompt-modal-title");
const promptLabel = document.getElementById("prompt-label");
const promptInput = document.getElementById("prompt-input");
const btnPromptCancel = document.getElementById("btn-prompt-cancel");
const btnPromptSave = document.getElementById("btn-prompt-save");
const promptClose = document.getElementById("prompt-modal-close");

// Confirm Modal Selectors
const confirmModal = document.getElementById("confirm-modal");
const confirmModalTitle = document.getElementById("confirm-modal-title");
const confirmModalMessage = document.getElementById("confirm-modal-message");
const btnConfirmCancel = document.getElementById("btn-confirm-cancel");
const btnConfirmSave = document.getElementById("btn-confirm-save");
const confirmClose = document.getElementById("confirm-modal-close");

// Header Action Buttons
const btnToggleSidebar = document.getElementById("btn-toggle-sidebar");
const btnUndo = document.getElementById("btn-undo");
const btnRedo = document.getElementById("btn-redo");
const btnExport = document.getElementById("btn-export");
const btnExportCsv = document.getElementById("btn-export-csv");
const btnPrint = document.getElementById("btn-print");
const btnExportAllClassPdfs = document.getElementById("btn-export-all-class-pdfs");
const btnExportAllTeacherPdfs = document.getElementById("btn-export-all-teacher-pdfs");
const btnImportTrigger = document.getElementById("btn-import-trigger");
const importFile = document.getElementById("import-file");
const btnAddTeacher = document.getElementById("btn-add-teacher");
const btnAddSubject = document.getElementById("btn-add-subject");

// Current Interactive View State
let currentViewMode = "class"; // "class" or "teacher"
let selectedClassId = "6-A";
let selectedTeacherId = "";
let activeEditingCell = { classId: null, day: null, period: null };
let editingEntry = null; // Track active edit inside modal: { day, idx }
let promptAction = null; // Callback when saving prompt modal
let confirmAction = null; // Callback when confirming delete modal

function applySidebarState() {
  const collapsed = localStorage.getItem("aerosched_sidebar_collapsed") === "true";
  const container = document.querySelector(".app-container");
  if (container) {
    container.classList.toggle("sidebar-collapsed", collapsed);
  }
}

let undoStack = [];
let redoStack = [];
const MAX_HISTORY_LIMIT = 20;

function pushStateToHistory() {
  undoStack.push(JSON.parse(JSON.stringify(state)));
  if (undoStack.length > MAX_HISTORY_LIMIT) {
    undoStack.shift();
  }
  redoStack = [];
  saveHistoryToLocalStorage();
  updateUndoRedoButtons();
}

function saveHistoryToLocalStorage() {
  try {
    localStorage.setItem("aerosched_undo_stack", JSON.stringify(undoStack));
    localStorage.setItem("aerosched_redo_stack", JSON.stringify(redoStack));
  } catch (e) {
    console.error("Failed to save history to local storage", e);
  }
}

function loadHistoryFromLocalStorage() {
  try {
    const undoRaw = localStorage.getItem("aerosched_undo_stack");
    const redoRaw = localStorage.getItem("aerosched_redo_stack");
    undoStack = undoRaw ? JSON.parse(undoRaw) : [];
    redoStack = redoRaw ? JSON.parse(redoRaw) : [];
  } catch (e) {
    console.error("Failed to load history from local storage", e);
    undoStack = [];
    redoStack = [];
  }
  updateUndoRedoButtons();
}

function updateUndoRedoButtons() {
  if (btnUndo) btnUndo.disabled = undoStack.length === 0;
  if (btnRedo) btnRedo.disabled = redoStack.length === 0;
}

function undo() {
  if (undoStack.length === 0) return;
  redoStack.push(JSON.parse(JSON.stringify(state)));
  state = undoStack.pop();
  
  saveToLocalStorage();
  saveHistoryToLocalStorage();
  recalculateConflicts();
  populateDropdowns();
  renderApp();
  updateUndoRedoButtons();
}

function redo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.parse(JSON.stringify(state)));
  state = redoStack.pop();

  saveToLocalStorage();
  saveHistoryToLocalStorage();
  recalculateConflicts();
  populateDropdowns();
  renderApp();
  updateUndoRedoButtons();
}

// Initialize App
function init() {
  applySidebarState();
  loadFromLocalStorage();
  loadHistoryFromLocalStorage();
  
  if (Object.keys(state.timetable).length === 0) {
    loadDemoData(false); // Load silent demo if fresh start
  } else {
    // Make sure all teachers have a maxLoad setting
    state.teachers.forEach(t => {
      if (!state.teacherSettings[t]) state.teacherSettings[t] = { maxLoad: 24 };
    });
    recalculateConflicts();
  }

  populateDropdowns();
  setupEventListeners();
  renderApp();
}

// Populate UI Dropdowns
function populateDropdowns() {
  // Populate teacher view selector
  selectTeacherView.innerHTML = "";
  state.teachers.sort().forEach(t => {
    const opt = document.createElement("option");
    opt.value = t;
    opt.textContent = t;
    selectTeacherView.appendChild(opt);
  });
  
  if (state.teachers.length > 0 && !selectedTeacherId) {
    selectedTeacherId = state.teachers[0];
  }
  selectTeacherView.value = selectedTeacherId;

  // Populate modal dropdowns
  modalSelectSubject.innerHTML = '<option value="">-- Choose Subject --</option>';
  state.subjects.sort().forEach(s => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = s;
    modalSelectSubject.appendChild(opt);
  });

  modalSelectTeacher.innerHTML = '<option value="">-- Choose Teacher --</option>';
  state.teachers.sort().forEach(t => {
    const opt = document.createElement("option");
    opt.value = t;
    opt.textContent = t;
    modalSelectTeacher.appendChild(opt);
  });
}

// Recalculate Conflict Detections
function recalculateConflicts() {
  const teacherScheduleMap = {}; // Key: "teacher|day|period" -> Array of { classId, subject }
  const foundConflicts = [];

  // Iterate over all entries in the timetable
  Object.keys(state.timetable).forEach(classId => {
    const classData = state.timetable[classId];
    if (!classData) return;
    
    DAYS.forEach(day => {
      const dayData = classData[day];
      if (!dayData) return;
      
      PERIODS.forEach(period => {
        const entries = dayData[period] || [];
        entries.forEach(entry => {
          if (!entry.teacher || !state.teachers.includes(entry.teacher)) return;
          
          const key = `${entry.teacher}|${day}|${period}`;
          if (!teacherScheduleMap[key]) {
            teacherScheduleMap[key] = [];
          }
          // Avoid duplicate counts in the same cell if teacher is assigned twice (though that should also be flagged)
          teacherScheduleMap[key].push({ classId, subject: entry.subject });
        });
      });
    });
  });

  // Flag conflicts where a teacher is assigned to >1 class in the same day & period
  // but ignore if they share the same grade prefix and same subject (combined classes)
  const getGradePrefix = (classId) => {
    const match = classId.match(/^(\d+)/);
    return match ? match[1] : classId;
  };

  Object.keys(teacherScheduleMap).forEach(key => {
    const occurrences = teacherScheduleMap[key];
    if (occurrences.length > 1) {
      // Group by gradePrefix and subject
      const groups = {};
      occurrences.forEach(occ => {
        const grade = getGradePrefix(occ.classId);
        const groupKey = `${grade}|${occ.subject}`;
        if (!groups[groupKey]) {
          groups[groupKey] = [];
        }
        groups[groupKey].push(occ);
      });

      // If there are multiple distinct teaching groups, it's a conflict!
      if (Object.keys(groups).length > 1) {
        const [teacher, day, period] = key.split('|');
        foundConflicts.push({
          teacher,
          day,
          period: parseInt(period),
          occurrences: occurrences
        });
      }
    }
  });

  // Clean up stale ignored conflicts
  const activeKeys = foundConflicts.map(c => `${c.teacher}|${c.day}|${c.period}`);
  state.ignoredConflicts = (state.ignoredConflicts || []).filter(key => activeKeys.includes(key));

  state.conflicts = foundConflicts;
}

// Calculate Teacher Loads
function calculateTeacherLoads() {
  const loads = {};
  state.teachers.forEach(t => {
    loads[t] = 0;
  });

  const getGradePrefix = (classId) => {
    const match = classId.match(/^(\d+)/);
    return match ? match[1] : classId;
  };

  // Group assignments by teacher, day, period
  const teacherDayPeriodMap = {};

  Object.keys(state.timetable).forEach(classId => {
    const classData = state.timetable[classId];
    if (!classData) return;
    
    DAYS.forEach(day => {
      const dayData = classData[day];
      if (!dayData) return;
      
      PERIODS.forEach(period => {
        const entries = dayData[period] || [];
        entries.forEach(entry => {
          if (!entry.teacher || loads[entry.teacher] === undefined) return;
          
          const key = `${entry.teacher}|${day}|${period}`;
          if (!teacherDayPeriodMap[key]) {
            teacherDayPeriodMap[key] = [];
          }
          teacherDayPeriodMap[key].push({ classId, subject: entry.subject });
        });
      });
    });
  });

  // Calculate workloads based on unique grade+subject sessions per slot
  Object.keys(teacherDayPeriodMap).forEach(key => {
    const [teacher] = key.split('|');
    const occurrences = teacherDayPeriodMap[key];
    
    const uniqueSessions = new Set();
    occurrences.forEach(occ => {
      const grade = getGradePrefix(occ.classId);
      uniqueSessions.add(`${grade}|${occ.subject}`);
    });
    
    loads[teacher] += uniqueSessions.size;
  });

  return loads;
}

// Render Entire Application
function renderApp() {
  // Update view titles
  if (currentViewMode === "class") {
    const displayClass = selectClass.options[selectClass.selectedIndex]?.text || selectedClassId;
    viewTitle.textContent = displayClass;
    viewSubtitle.innerHTML = 'Class Timetable Grid <span class="no-print">(Editable)</span>';
    timetableTable.classList.remove("view-mode-teacher");
  } else {
    const loads = calculateTeacherLoads();
    const totalPeriods = loads[selectedTeacherId] || 0;
    viewTitle.textContent = `Schedule: ${selectedTeacherId}`;
    viewSubtitle.innerHTML = `Teacher's Personal View <span class="no-print">(Read-Only)</span> — Total Weekly Periods: <strong>${totalPeriods}</strong>`;
    timetableTable.classList.add("view-mode-teacher");
  }

  // Render Grid
  renderTimetableGrid();
  
  // Render Sidebar Panels
  renderConflictsSidebar();
  renderTeacherLoadSidebar();
  renderSubjectDatabaseSidebar();
  
  // Render Class Subject Load Sidebar
  renderClassSubjectLoadSidebar();
}

// Render Timetable Grid
function renderTimetableGrid() {
  timetableBody.innerHTML = "";
  
  DAYS.forEach((day, dayIdx) => {
    const tr = document.createElement("tr");
    
    // Day Label Cell
    const tdDay = document.createElement("td");
    tdDay.textContent = getShortDayName(day);
    tdDay.className = "col-day";
    tr.appendChild(tdDay);

    // Period Cells
    PERIODS.forEach(period => {
      const td = document.createElement("td");
      
      const cellContainer = document.createElement("div");
      cellContainer.className = "timetable-cell";

      if (currentViewMode === "class") {
        // Fetch class assignments
        const classData = state.timetable[selectedClassId] || {};
        const dayData = classData[day] || {};
        const entries = dayData[period] || [];

        // Apply visual properties
        if (entries.length > 1) {
          cellContainer.classList.add("has-multiple-entries");
        }
        
        let hasConflict = false;
        
        // Render each assignment card
        const listDiv = document.createElement("div");
        listDiv.className = "cell-entries-list";
        
        entries.forEach((entry, idx) => {
          const card = document.createElement("div");
          card.className = "cell-entry-card";
          
          // Check if this teacher is conflicting at this specific time
          const isConflicting = state.conflicts.some(c => 
            c.teacher === entry.teacher && c.day === day && c.period === period && !state.ignoredConflicts.includes(`${c.teacher}|${c.day}|${c.period}`)
          );

          if (isConflicting) {
            hasConflict = true;
            card.style.borderLeft = "2.5px solid var(--color-danger)";
            card.style.background = "rgba(244, 63, 94, 0.15)";
          }

          card.innerHTML = `
            <div class="subj-name">${escapeHtml(formatSubjectDisplayName(entry.subject))}</div>
            <div class="teach-name">${escapeHtml(entry.teacher)}</div>
          `;
          listDiv.appendChild(card);
        });

        if (hasConflict) {
          cellContainer.classList.add("has-conflict");
        }

        cellContainer.appendChild(listDiv);

        // Add Edit / Plus button
        const btnAdd = document.createElement("button");
        btnAdd.className = "cell-add-btn";
        btnAdd.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M12 5v14M5 12h14"/></svg> ${entries.length > 0 ? "Edit Period" : "Assign"}`;
        btnAdd.addEventListener("click", (e) => {
          e.stopPropagation();
          openEditModal(selectedClassId, day, period);
        });
        cellContainer.appendChild(btnAdd);

        // Double click anywhere on cell to open modal
        cellContainer.addEventListener("click", () => {
          openEditModal(selectedClassId, day, period);
        });

      } else {
        // Teacher View Mode
        // Gather assignments for selectedTeacherId across all classes
        const teacherEntries = [];
        
        Object.keys(state.timetable).forEach(cId => {
          const classData = state.timetable[cId] || {};
          const dayData = classData[day] || {};
          const entries = dayData[period] || [];
          
          entries.forEach(entry => {
            if (entry.teacher === selectedTeacherId) {
              teacherEntries.push({
                classId: cId,
                subject: entry.subject
              });
            }
          });
        });

        // Group by subject to combine multiple classes for the same subject
        const groupedEntriesMap = {};
        teacherEntries.forEach(ent => {
          if (!groupedEntriesMap[ent.subject]) {
            groupedEntriesMap[ent.subject] = [];
          }
          groupedEntriesMap[ent.subject].push(ent.classId);
        });

        const groupedEntries = Object.keys(groupedEntriesMap).map(subj => {
          const classes = groupedEntriesMap[subj].sort((a, b) => CLASS_LIST.indexOf(a) - CLASS_LIST.indexOf(b));
          return {
            subject: subj,
            classId: classes.join(", ")
          };
        });

        const isConflicting = state.conflicts.some(c => 
          c.teacher === selectedTeacherId && c.day === day && c.period === period && !state.ignoredConflicts.includes(`${c.teacher}|${c.day}|${c.period}`)
        );

        if (isConflicting) {
          cellContainer.classList.add("has-conflict");
        }

        const listDiv = document.createElement("div");
        listDiv.className = "cell-entries-list";

        groupedEntries.forEach(ent => {
          const card = document.createElement("div");
          card.className = "cell-entry-card";
          
          if (isConflicting) {
            card.style.borderLeft = "2.5px solid var(--color-danger)";
            card.style.background = "rgba(244, 63, 94, 0.15)";
          }

          card.innerHTML = `
            <div class="subj-name">${escapeHtml(formatSubjectDisplayName(ent.subject))}</div>
            <div class="class-name">${escapeHtml(ent.classId)}</div>
          `;
          listDiv.appendChild(card);
        });

        cellContainer.appendChild(listDiv);
      }

      td.appendChild(cellContainer);
      tr.appendChild(td);

      // Inject Breakfast Break Column
      if (period === 2) {
        if (dayIdx === 0) {
          const tdBreak = document.createElement("td");
          tdBreak.className = "col-break-cell";
          tdBreak.setAttribute("rowspan", DAYS.length.toString());
          tdBreak.innerHTML = `
            <div class="break-cell-content">
              <span class="break-label">Breakfast</span>
              <span class="break-time">08:55 - 09:30</span>
            </div>
          `;
          tr.appendChild(tdBreak);
        }
      }

      // Inject Short Break Column
      if (period === 5) {
        if (dayIdx === 0) {
          const tdBreak = document.createElement("td");
          tdBreak.className = "col-break-cell";
          tdBreak.setAttribute("rowspan", DAYS.length.toString());
          tdBreak.innerHTML = `
            <div class="break-cell-content">
              <span class="break-label">Break</span>
              <span class="break-time">11:30 - 11:40</span>
            </div>
          `;
          tr.appendChild(tdBreak);
        }
      }
    });

    timetableBody.appendChild(tr);
  });
}

// Render Conflicts Panel
function renderConflictsSidebar() {
  conflictsList.innerHTML = "";

  const activeConflicts = state.conflicts || [];

  // Active badge
  const activeCount = activeConflicts.length;
  clashBadge.textContent = activeCount;
  if (activeCount > 0) {
    clashBadge.className = "badge badge-danger";
  } else {
    clashBadge.className = "badge badge-zero";
  }
  if (btnAiResolveAll) btnAiResolveAll.style.display = "inline-flex";

  // Render Active Conflicts
  if (activeCount === 0) {
    conflictsList.innerHTML = `
      <div class="empty-state">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
        <p>No active conflicts.</p>
      </div>
    `;
  } else {
    activeConflicts.forEach(c => {
      const item = document.createElement("div");
      item.className = "conflict-item";
      
      const classStrings = c.occurrences.map(o => `${o.classId} (${formatSubjectDisplayName(o.subject)})`).join(" & ");
      const key = `${c.teacher}|${c.day}|${c.period}`;

      item.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
          <div class="confl-title" style="flex: 1;">${escapeHtml(c.teacher)}</div>
          <div>
            <button class="btn-ai-action btn-ai-fix-single" data-key="${key}" style="padding: 2px 6px; font-size: 10px; height: 20px; white-space: nowrap;">✨ Fix</button>
          </div>
        </div>
        <div>Double Booking on <strong>${c.day}</strong>, Period <strong>${c.period}</strong></div>
        <div style="margin-top: 4px; font-weight: 500; color: #991b1b;">Classes: ${escapeHtml(classStrings)}</div>
      `;

      // AI single fix logic
      item.querySelector(".btn-ai-fix-single").addEventListener("click", (e) => {
        e.stopPropagation();
        openAiResolverModal(key);
      });

      // Clicking item scrolls to cell
      item.style.cursor = "pointer";
      item.addEventListener("click", (e) => {
        if (e.target.classList.contains("btn-ai-fix-single")) return;
        if (currentViewMode !== "class") {
          currentViewMode = "class";
          modeClass.classList.add("active");
          modeTeacher.classList.remove("active");
          classSelectContainer.classList.remove("hidden");
          teacherSelectContainer.classList.add("hidden");
        }
        
        const targetClass = c.occurrences[0].classId;
        selectClass.value = targetClass;
        selectedClassId = targetClass;
        
        renderApp();
        
        setTimeout(() => {
          openEditModal(targetClass, c.day, c.period);
        }, 50);
      });

      conflictsList.appendChild(item);
    });
  }
}

// Render Teacher Workload Sidebar
function renderTeacherLoadSidebar() {
  teacherLoadList.innerHTML = "";
  const loads = calculateTeacherLoads();

  state.teachers.sort().forEach(t => {
    const currentLoad = loads[t] || 0;
    const settings = state.teacherSettings[t] || { maxLoad: 24 };
    const maxLoad = settings.maxLoad;
    const loadPercent = Math.min((currentLoad / maxLoad) * 100, 100);
    
    // Choose progress bar color
    let barColorClass = "normal";
    if (currentLoad > maxLoad) {
      barColorClass = "danger";
    } else if (currentLoad >= maxLoad * 0.8) {
      barColorClass = "warning";
    }

    const item = document.createElement("div");
    item.className = "teacher-load-item";
    
    item.innerHTML = `
      <div class="load-info">
        <div class="load-name-wrapper">
          <span class="load-name">${escapeHtml(t)}</span>
          <button class="btn-edit-teacher" data-name="${escapeHtml(t)}" title="Edit Teacher Name">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-delete-teacher" data-name="${escapeHtml(t)}" title="Delete Teacher">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
          </button>
        </div>
        <div class="load-count"><span>${currentLoad}</span> / ${maxLoad} Periods</div>
      </div>
      <div class="progress-bar-bg">
        <div class="progress-bar-fill ${barColorClass}" style="width: ${loadPercent}%"></div>
      </div>
    `;

    // Hook up edit event
    item.querySelector(".btn-edit-teacher").addEventListener("click", (e) => {
      e.stopPropagation();
      openPromptModal("Edit Teacher Name", "Teacher Name", "e.g. Mrs. Davis", (newName) => {
        renameTeacher(t, newName);
      }, t);
    });

    // Hook up delete event
    item.querySelector(".btn-delete-teacher").addEventListener("click", (e) => {
      e.stopPropagation();
      deleteTeacher(t);
    });

    teacherLoadList.appendChild(item);
  });
}

// Dynamic Subject Color Palette Helper
function getSubjectColors(subj) {
  const palettes = [
    { text: "linear-gradient(135deg, #a5b4fc, #6366f1)", bg: "rgba(99, 102, 241, 0.04)", border: "rgba(99, 102, 241, 0.15)", hoverGlow: "rgba(99, 102, 241, 0.3)" },
    { text: "linear-gradient(135deg, #6ee7b7, #10b981)", bg: "rgba(16, 185, 129, 0.04)", border: "rgba(16, 185, 129, 0.15)", hoverGlow: "rgba(16, 185, 129, 0.3)" },
    { text: "linear-gradient(135deg, #fca5a5, #f43f5e)", bg: "rgba(244, 63, 94, 0.04)", border: "rgba(244, 63, 94, 0.15)", hoverGlow: "rgba(244, 63, 94, 0.3)" },
    { text: "linear-gradient(135deg, #f59e0b, #d97706)", bg: "rgba(217, 119, 6, 0.05)", border: "rgba(217, 119, 6, 0.15)", hoverGlow: "rgba(217, 119, 6, 0.3)" },
    { text: "linear-gradient(135deg, #7dd3fc, #0ea5e9)", bg: "rgba(14, 165, 233, 0.04)", border: "rgba(14, 165, 233, 0.15)", hoverGlow: "rgba(14, 165, 233, 0.3)" },
    { text: "linear-gradient(135deg, #c084fc, #a855f7)", bg: "rgba(168, 85, 247, 0.04)", border: "rgba(168, 85, 247, 0.15)", hoverGlow: "rgba(168, 85, 247, 0.3)" }
  ];
  
  let hash = 0;
  for (let i = 0; i < subj.length; i++) {
    hash = subj.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % palettes.length;
  return palettes[index];
}

// Render Class Subject Load Sidebar Panel
function renderClassSubjectLoadSidebar() {
  if (!classSubjectLoadPanel || !classSubjectLoadList) return;

  const classLoadBadge = document.getElementById("class-load-badge");
  const printSubjectLoadContainer = document.getElementById("print-only-subject-load-container");
  const printSubjectLoadList = document.getElementById("print-subject-load-list");

  if (currentViewMode !== "class") {
    classSubjectLoadPanel.style.display = "none";
    if (printSubjectLoadContainer) {
      printSubjectLoadContainer.classList.add("print-hidden");
    }
    return;
  }

  if (printSubjectLoadContainer) {
    printSubjectLoadContainer.classList.remove("print-hidden");
  }

  // Calculate subject counts
  const subjectCounts = {};
  const classData = state.timetable[selectedClassId] || {};
  DAYS.forEach(day => {
    const dayData = classData[day] || {};
    PERIODS.forEach(period => {
      const entries = dayData[period] || [];
      entries.forEach(entry => {
        if (entry.subject) {
          subjectCounts[entry.subject] = (subjectCounts[entry.subject] || 0) + 1;
        }
      });
    });
  });

  const subjectsWithCounts = Object.keys(subjectCounts).sort();

  let totalPeriods = 0;
  subjectsWithCounts.forEach(subj => {
    totalPeriods += subjectCounts[subj];
  });

  if (classLoadBadge) {
    classLoadBadge.textContent = totalPeriods;
    if (totalPeriods > 0) {
      classLoadBadge.className = "badge badge-primary";
    } else {
      classLoadBadge.className = "badge badge-zero";
    }
  }

  if (subjectsWithCounts.length === 0) {
    const emptyHtml = `
      <div class="empty-state" style="padding: 12px 0; grid-column: span 2;">
        <p style="font-size: 11px; color: var(--text-muted);">No subjects assigned yet.</p>
      </div>
    `;
    classSubjectLoadList.innerHTML = emptyHtml;
    classSubjectLoadPanel.style.display = "block";
    
    if (printSubjectLoadList) {
      printSubjectLoadList.innerHTML = `<div style="font-size: 8.5pt; color: #444; font-style: italic;">No subjects assigned yet.</div>`;
    }
    return;
  }

  classSubjectLoadList.innerHTML = "";
  if (printSubjectLoadList) {
    printSubjectLoadList.innerHTML = "";
  }

  subjectsWithCounts.forEach(subj => {
    const count = subjectCounts[subj];
    const colors = getSubjectColors(subj);
    const item = document.createElement("div");
    item.className = "class-subject-load-item";
    
    // Set dynamic style values
    item.style.background = colors.bg;
    item.style.borderColor = colors.border;
    item.style.setProperty('--hover-glow', colors.hoverGlow);
    
    // Extrapolate accent color for hover border from gradient
    const parts = colors.text.match(/#([a-fA-F0-9]{6})/g);
    const solidColor = parts && parts.length > 0 ? parts[parts.length - 1] : "var(--color-primary)";
    item.style.setProperty('--hover-border', solidColor);

    item.innerHTML = `
      <div class="subj-name" title="${escapeHtml(subj)}">${escapeHtml(formatSubjectDisplayName(subj))}</div>
      <div class="period-count" style="color: ${solidColor};">${count}</div>
    `;
    classSubjectLoadList.appendChild(item);

    // Populate print subject load
    if (printSubjectLoadList) {
      const printItem = document.createElement("div");
      printItem.className = "print-subject-load-item";
      printItem.innerHTML = `
        <span class="subj-name">${escapeHtml(formatSubjectDisplayName(subj))}</span>
        <span class="period-count">${count}</span>
      `;
      printSubjectLoadList.appendChild(printItem);
    }
  });

  classSubjectLoadPanel.style.display = "block";
}

// Render Subject Database Sidebar
function renderSubjectDatabaseSidebar() {
  subjectTagList.innerHTML = "";
  state.subjects.sort().forEach(s => {
    const tag = document.createElement("div");
    tag.className = "subject-tag";
    tag.innerHTML = `
      <span>${escapeHtml(s)}</span>
      <button class="btn-delete-subject" data-name="${escapeHtml(s)}">&times;</button>
    `;

    tag.querySelector(".btn-delete-subject").addEventListener("click", () => {
      deleteSubject(s);
    });

    subjectTagList.appendChild(tag);
  });
}

// Open Edit Period Modal
function openEditModal(classId, day, period) {
  activeEditingCell = { classId, period };
  
  modalTitle.textContent = `Configure Slot`;
  modalDesc.textContent = `${classId} — Period ${period}`;
  
  // Clear all checkboxes and check only the clicked day's checkbox
  const checkboxes = document.querySelectorAll(".modal-day-checkbox");
  checkboxes.forEach(cb => {
    cb.checked = (cb.value === day);
  });
  
  // Populate combine checkboxes
  modalCombineCheckboxes.innerHTML = "";
  const getGradePrefix = (cid) => {
    const match = cid.match(/^(\d+)/);
    return match ? match[1] : cid;
  };
  const grade = getGradePrefix(classId);
  const otherClasses = state.classes.filter(c => c !== classId && getGradePrefix(c) === grade);

  if (otherClasses.length > 0) {
    modalCombineGroup.style.display = "block";
    otherClasses.sort().forEach(c => {
      const label = document.createElement("label");
      label.className = "combine-checkbox-label";
      label.innerHTML = `<input type="checkbox" class="modal-combine-checkbox" value="${c}"> ${c}`;
      modalCombineCheckboxes.appendChild(label);
    });
  } else {
    modalCombineGroup.style.display = "none";
  }
  
  editingEntry = null;
  btnAddEntryConfirm.textContent = "Add to Period";
  modalSelectSubject.value = "";
  modalSelectTeacher.value = "";

  renderModalEntries();
  
  editModal.classList.add("open");
}

// Render Entries Inside Modal
function renderModalEntries() {
  const { classId, period } = activeEditingCell;
  modalEntriesList.innerHTML = "";
  let hasEntries = false;

  DAYS.forEach(day => {
    const classData = state.timetable[classId] || {};
    const dayData = classData[day] || {};
    const entries = dayData[period] || [];

    entries.forEach((entry, idx) => {
      hasEntries = true;
      const item = document.createElement("div");
      item.className = "modal-entry-item";
      
      // Check if entry has conflict
      const hasConflict = state.conflicts.some(c => 
        c.teacher === entry.teacher && c.day === day && c.period === period && !state.ignoredConflicts.includes(`${c.teacher}|${c.day}|${c.period}`)
      );

      let conflictIndicator = "";
      if (hasConflict) {
        conflictIndicator = `<span class="badge badge-danger" style="font-size: 9px; padding: 1px 6px; margin-left: 6px;">Clash</span>`;
      }

      item.innerHTML = `
        <div class="modal-entry-details">
          <div class="entry-subj">
            <span class="entry-day-badge">${day.substring(0,3)}</span>
            ${escapeHtml(formatSubjectDisplayName(entry.subject))} ${conflictIndicator}
          </div>
          <div class="entry-teach">${escapeHtml(entry.teacher)}</div>
        </div>
        <div style="display: flex; gap: 6px;">
          <button class="btn btn-secondary btn-edit-entry" style="padding: 4px 10px; font-size: 11px; border: 1px solid var(--border-color);">Edit</button>
          <button class="btn btn-danger btn-remove-entry" style="padding: 4px 10px; font-size: 11px;">Remove</button>
        </div>
      `;

      item.querySelector(".btn-edit-entry").addEventListener("click", () => {
        editingEntry = { day, idx };
        modalSelectSubject.value = entry.subject;
        modalSelectTeacher.value = entry.teacher;
        
        // Check only the checkbox for this day
        const dayCheckboxes = document.querySelectorAll(".modal-day-checkbox");
        dayCheckboxes.forEach(cb => {
          cb.checked = (cb.value === day);
        });

        btnAddEntryConfirm.textContent = "Update Assignment";
      });

      item.querySelector(".btn-remove-entry").addEventListener("click", () => {
        removeAssignment(day, idx);
      });

      modalEntriesList.appendChild(item);
    });
  });

  if (!hasEntries) {
    modalEntriesList.innerHTML = `
      <div class="empty-state" style="padding: 10px 0;">
        <p>No weekly subjects assigned to this period yet.</p>
      </div>
    `;
  }
}

// Add New Assignment from Modal
function addAssignment() {
  const { classId, period } = activeEditingCell;
  const checkedBoxes = document.querySelectorAll(".modal-day-checkbox:checked");
  const checkedCombineBoxes = document.querySelectorAll(".modal-combine-checkbox:checked");
  const subject = modalSelectSubject.value;
  const teacher = modalSelectTeacher.value;

  if (checkedBoxes.length === 0) {
    alert("Please select at least one day.");
    return;
  }

  if (!subject || !teacher) {
    alert("Please select both a Subject and a Teacher.");
    return;
  }

  pushStateToHistory();

  // If editing an existing entry, remove the old one first
  if (editingEntry) {
    const { day: oldDay, idx: oldIdx } = editingEntry;
    if (state.timetable[classId]?.[oldDay]?.[period]) {
      state.timetable[classId][oldDay][period].splice(oldIdx, 1);
      // Clean up empty containers
      if (state.timetable[classId][oldDay][period].length === 0) {
        delete state.timetable[classId][oldDay][period];
      }
      if (Object.keys(state.timetable[classId][oldDay]).length === 0) {
        delete state.timetable[classId][oldDay];
      }
      if (Object.keys(state.timetable[classId]).length === 0) {
        delete state.timetable[classId];
      }
    }
    editingEntry = null;
    btnAddEntryConfirm.textContent = "Add to Period";
  }

  // Get list of all target classes (main class + checked combine classes)
  const targetClasses = [classId];
  checkedCombineBoxes.forEach(cb => {
    targetClasses.push(cb.value);
  });

  // Loop through all target classes and selected days, and add the assignment
  targetClasses.forEach(cId => {
    checkedBoxes.forEach(cb => {
      const day = cb.value;

      if (!state.timetable[cId]) state.timetable[cId] = {};
      if (!state.timetable[cId][day]) state.timetable[cId][day] = {};
      if (!state.timetable[cId][day][period]) state.timetable[cId][day][period] = [];

      const currentEntries = state.timetable[cId][day][period];
      const duplicate = currentEntries.some(e => e.subject === subject && e.teacher === teacher);
      if (!duplicate) {
        currentEntries.push({ subject, teacher });
      }
    });
  });

  recalculateConflicts();
  saveToLocalStorage();
  
  renderModalEntries();
  renderApp();

  modalSelectSubject.value = "";
  modalSelectTeacher.value = "";
}

// Remove Assignment from Modal
function removeAssignment(day, idx) {
  pushStateToHistory();
  const { classId, period } = activeEditingCell;
  
  if (state.timetable[classId]?.[day]?.[period]) {
    state.timetable[classId][day][period].splice(idx, 1);
    
    // Clean up empty periods/days/classes
    if (state.timetable[classId][day][period].length === 0) {
      delete state.timetable[classId][day][period];
    }
    if (Object.keys(state.timetable[classId][day]).length === 0) {
      delete state.timetable[classId][day];
    }
    if (Object.keys(state.timetable[classId]).length === 0) {
      delete state.timetable[classId];
    }
  }

  recalculateConflicts();
  saveToLocalStorage();
  
  renderModalEntries();
  renderApp();
}

// Add a New Teacher Database Entry
function promptAddTeacher() {
  openPromptModal("Add Teacher", "Teacher Name", "e.g. Mrs. Davis", (name) => {
    name = name.trim();
    if (!name) return;
    if (state.teachers.includes(name)) {
      alert("Teacher already exists!");
      return;
    }
    pushStateToHistory();
    state.teachers.push(name);
    state.teacherSettings[name] = { maxLoad: 24 }; // default 24 period max load
    
    saveToLocalStorage();
    populateDropdowns();
    renderApp();
  });
}

// Delete a Teacher from Database
function deleteTeacher(teacherName) {
  openConfirmModal(
    "Confirm Deletion",
    `Are you sure you want to delete "${teacherName}"? This will remove them from the database and wipe all their scheduled classes.`,
    () => {
      pushStateToHistory();
      state.teachers = state.teachers.filter(t => t !== teacherName);
      delete state.teacherSettings[teacherName];

      Object.keys(state.timetable).forEach(classId => {
        DAYS.forEach(day => {
          if (state.timetable[classId]?.[day]) {
            PERIODS.forEach(period => {
              if (state.timetable[classId][day][period]) {
                state.timetable[classId][day][period] = state.timetable[classId][day][period].filter(e => e.teacher !== teacherName);
                if (state.timetable[classId][day][period].length === 0) {
                  delete state.timetable[classId][day][period];
                }
              }
            });
          }
        });
      });

      recalculateConflicts();
      saveToLocalStorage();
      populateDropdowns();
      renderApp();
    }
  );
}

// Rename a Teacher in Database and timetable
function renameTeacher(oldName, newName) {
  oldName = oldName.trim();
  newName = newName.trim();
  if (!newName) return;
  if (oldName === newName) return;

  if (state.teachers.includes(newName)) {
    alert("A teacher with that name already exists!");
    return;
  }

  pushStateToHistory();

  // 1. Update teachers array
  state.teachers = state.teachers.map(t => t === oldName ? newName : t);

  // 2. Update settings key
  if (state.teacherSettings[oldName]) {
    state.teacherSettings[newName] = { ...state.teacherSettings[oldName] };
    delete state.teacherSettings[oldName];
  } else {
    state.teacherSettings[newName] = { maxLoad: 24 };
  }

  // 3. Update all timetable scheduled slots
  Object.keys(state.timetable).forEach(classId => {
    DAYS.forEach(day => {
      if (state.timetable[classId]?.[day]) {
        PERIODS.forEach(period => {
          if (state.timetable[classId][day][period]) {
            state.timetable[classId][day][period].forEach(e => {
              if (e.teacher === oldName) {
                e.teacher = newName;
              }
            });
          }
        });
      }
    });
  });

  // 4. Update ignored conflicts
  state.ignoredConflicts = state.ignoredConflicts.map(key => {
    const parts = key.split("|");
    if (parts[0] === oldName) {
      parts[0] = newName;
      return parts.join("|");
    }
    return key;
  });

  // 5. Update active view state if matches
  if (selectedTeacherId === oldName) {
    selectedTeacherId = newName;
    selectTeacherView.value = newName;
  }

  recalculateConflicts();
  saveToLocalStorage();
  populateDropdowns();
  renderApp();
}


// Add a New Subject Database Entry
function promptAddSubject() {
  openPromptModal("Add Subject", "Subject Name", "e.g. Political Science", (name) => {
    name = name.trim();
    if (!name) return;
    if (state.subjects.includes(name)) {
      alert("Subject already exists!");
      return;
    }
    pushStateToHistory();
    state.subjects.push(name);
    
    saveToLocalStorage();
    populateDropdowns();
    renderApp();
  });
}

// Delete a Subject from Database
function deleteSubject(subjectName) {
  openConfirmModal(
    "Confirm Deletion",
    `Are you sure you want to delete the subject "${subjectName}"? This will also remove all scheduled entries for this subject.`,
    () => {
      pushStateToHistory();
      state.subjects = state.subjects.filter(s => s !== subjectName);

      // Clean up references in timetable
      Object.keys(state.timetable).forEach(classId => {
        DAYS.forEach(day => {
          if (state.timetable[classId]?.[day]) {
            PERIODS.forEach(period => {
              if (state.timetable[classId][day][period]) {
                state.timetable[classId][day][period] = state.timetable[classId][day][period].filter(e => e.subject !== subjectName);
                if (state.timetable[classId][day][period].length === 0) {
                  delete state.timetable[classId][day][period];
                }
              }
            });
          }
        });
      });

      recalculateConflicts();
      saveToLocalStorage();
      populateDropdowns();
      renderApp();
    }
  );
}

// Custom Input Prompt Modal Helpers
function openPromptModal(title, label, placeholder, callback, defaultValue = "") {
  promptModalTitle.textContent = title;
  promptLabel.textContent = label;
  promptInput.placeholder = placeholder;
  promptInput.value = defaultValue;
  promptAction = callback;
  promptModal.classList.add("open");
  promptInput.focus();
}

function closePromptModal() {
  promptModal.classList.remove("open");
  promptAction = null;
}

function openConfirmModal(title, message, callback) {
  confirmModalTitle.textContent = title;
  confirmModalMessage.textContent = message;
  confirmAction = callback;
  confirmModal.classList.add("open");
}

function closeConfirmModal() {
  confirmModal.classList.remove("open");
  confirmAction = null;
}

// LocalStorage Persistence
function saveToLocalStorage() {
  localStorage.setItem("aerosched_state", JSON.stringify(state));
}

function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem("aerosched_state");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        state = {
          classes: parsed.classes || [...CLASS_LIST],
          teachers: parsed.teachers || [...DEFAULT_TEACHERS],
          subjects: parsed.subjects || [...DEFAULT_SUBJECTS],
          timetable: parsed.timetable || {},
          teacherSettings: parsed.teacherSettings || {},
          ignoredConflicts: parsed.ignoredConflicts || [],
          conflicts: []
        };
      }
    }
  } catch (e) {
    console.error("Failed to load local storage state", e);
  }
}

// Demo Data Loader
function loadDemoData(alertUser = true) {
  if (alertUser) {
    pushStateToHistory();
  }
  // Clear and populate default database
  state.classes = [...CLASS_LIST];
  state.teachers = [...DEFAULT_TEACHERS];
  state.subjects = [...DEFAULT_SUBJECTS];
  state.timetable = {};
  state.teacherSettings = {};
  
  state.teachers.forEach(t => {
    state.teacherSettings[t] = { maxLoad: t.includes("Anurag") ? 18 : t.includes("Vivek") ? 20 : 24 };
  });

  // Timetable helper to assign quickly
  const assign = (classId, day, period, subject, teacher) => {
    if (!state.timetable[classId]) state.timetable[classId] = {};
    if (!state.timetable[classId][day]) state.timetable[classId][day] = {};
    if (!state.timetable[classId][day][period]) state.timetable[classId][day][period] = [];
    state.timetable[classId][day][period].push({ subject, teacher });
  };

  // Populate Class 6-A Demo Timetable (clean)
  assign("6-A", "Monday", 1, "English", "Seema yadav (TGT Eng)");
  assign("6-A", "Monday", 2, "Science", "Neelam (TGT Sci)");
  assign("6-A", "Monday", 3, "Hindi", "Aradhna pathak (TGT Hindi)");
  assign("6-A", "Monday", 4, "SST", "Mahima (TGT SST)");
  assign("6-A", "Monday", 5, "Mathematics", "Kailashpati (TGT Maths)");
  assign("6-A", "Monday", 6, "Sanskrit", "Ravi (TGT Skt)");

  // Populate Class 6-B Demo Timetable (clean)
  assign("6-B", "Monday", 1, "Hindi", "Chetana (TGT Hindi)");
  assign("6-B", "Monday", 2, "SST", "Pratima (TGT SST)");
  assign("6-B", "Monday", 3, "Mathematics", "Atul Shrivastava (TGT Maths)");
  assign("6-B", "Monday", 4, "Science", "Rinku (TGT Sci)");
  assign("6-B", "Monday", 5, "Sanskrit", "Jaganmay (TGT Skt)");
  assign("6-B", "Monday", 6, "English", "Pandrinath (TGT Eng)");

  // Populate Class 11-PCM Demo Timetable
  assign("11-PCM", "Monday", 1, "Physics", "Vivek shrotriya (PGT Phys)");
  assign("11-PCM", "Monday", 2, "Chemistry", "Ashish Kumar dhull (PGT Chem)");
  assign("11-PCM", "Monday", 3, "English", "Balwant (PGT Eng)");
  assign("11-PCM", "Monday", 4, "Mathematics", "Rakesh Kumar Yadav (PGT Maths)");
  assign("11-PCM", "Monday", 5, "Computer Science", "Anurag Sawle (PGT CS)");
  
  // Multi-entry slot demo (Practical splits)
  assign("11-PCM", "Monday", 6, "Physics Practical", "Vivek shrotriya (PGT Phys)");
  assign("11-PCM", "Monday", 6, "Chemistry Practical", "Ashish Kumar dhull (PGT Chem)");

  // Create intentional conflicts to demonstrate clash detection!
  // Rakesh Kumar Yadav scheduled in 11-PCM and 12-PCM at Monday, Period 4
  assign("12-PCM", "Monday", 4, "Mathematics", "Rakesh Kumar Yadav (PGT Maths)"); 

  // Anurag Sawle scheduled in 11-PCM and 12-PCM at Monday, Period 5
  assign("12-PCM", "Monday", 5, "Computer Science", "Anurag Sawle (PGT CS)");

  // Calculate conflicts and save
  recalculateConflicts();
  saveToLocalStorage();

  if (alertUser) {
    alert("Demo data successfully loaded! Look out for conflict alerts on Monday Period 4 (Rakesh Kumar Yadav) and Monday Period 5 (Anurag Sawle).");
    populateDropdowns();
    renderApp();
  }
}

// Setup Event Listeners
function setupEventListeners() {
  // Class Select Changes
  selectClass.addEventListener("change", (e) => {
    selectedClassId = e.target.value;
    renderApp();
  });

  // Teacher View Select Changes
  selectTeacherView.addEventListener("change", (e) => {
    selectedTeacherId = e.target.value;
    renderApp();
  });

  // Switch to Class View
  modeClass.addEventListener("click", () => {
    currentViewMode = "class";
    modeClass.classList.add("active");
    modeTeacher.classList.remove("active");
    classSelectContainer.classList.remove("hidden");
    teacherSelectContainer.classList.add("hidden");
    renderApp();
  });

  // Switch to Teacher View
  modeTeacher.addEventListener("click", () => {
    currentViewMode = "teacher";
    modeTeacher.classList.add("active");
    modeClass.classList.remove("active");
    teacherSelectContainer.classList.remove("hidden");
    classSelectContainer.classList.add("hidden");
    renderApp();
  });

  // Modal Buttons
  btnAddEntryConfirm.addEventListener("click", addAssignment);
  btnModalClose.addEventListener("click", () => editModal.classList.remove("open"));
  modalClose.addEventListener("click", () => editModal.classList.remove("open"));

  // Day Selector "All" Toggle Button
  btnSelectAllDays.addEventListener("click", () => {
    const checkboxes = document.querySelectorAll(".modal-day-checkbox");
    const allChecked = Array.from(checkboxes).every(cb => cb.checked);
    checkboxes.forEach(cb => cb.checked = !allChecked);
  });

  // Prompt Modal Buttons
  btnPromptSave.addEventListener("click", () => {
    const val = promptInput.value;
    if (promptAction) promptAction(val);
    closePromptModal();
  });
  
  btnPromptCancel.addEventListener("click", closePromptModal);
  promptClose.addEventListener("click", closePromptModal);
  promptInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      btnPromptSave.click();
    }
  });

  // Confirm Modal Buttons
  btnConfirmSave.addEventListener("click", () => {
    if (confirmAction) confirmAction();
    closeConfirmModal();
  });
  btnConfirmCancel.addEventListener("click", closeConfirmModal);
  confirmClose.addEventListener("click", closeConfirmModal);

  // Sidebar manage buttons
  btnAddTeacher.addEventListener("click", promptAddTeacher);
  btnAddSubject.addEventListener("click", promptAddSubject);

  // Export CSV
  if (btnExportCsv) {
    btnExportCsv.addEventListener("click", () => {
      let filename = "aerosched_timetable.csv";
      if (currentViewMode === "class") {
        filename = `aerosched_class_${selectedClassId.toLowerCase()}.csv`;
      } else {
        const safeTeacher = selectedTeacherId.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();
        filename = `aerosched_teacher_${safeTeacher}.csv`;
      }
      exportTableToCSV("timetable-table", filename);
    });
  }

  // Print Board
  if (btnPrint) {
    btnPrint.addEventListener("click", () => {
      let filename = "";
      if (currentViewMode === "class") {
        const displayClass = selectClass.options[selectClass.selectedIndex]?.text || selectedClassId;
        filename = displayClass;
      } else {
        filename = selectedTeacherId;
      }
      const originalTitle = document.title;
      document.title = filename;
      window.print();
      setTimeout(() => {
        document.title = originalTitle;
      }, 500);
    });
  }

  // Save as PDF
  const btnSavePdf = document.getElementById("btn-save-pdf");
  if (btnSavePdf) {
    btnSavePdf.addEventListener("click", () => {
      let filename = "";
      if (currentViewMode === "class") {
        const displayClass = selectClass.options[selectClass.selectedIndex]?.text || selectedClassId;
        filename = displayClass;
      } else {
        filename = selectedTeacherId;
      }
      const originalTitle = document.title;
      document.title = filename;
      window.print();
      setTimeout(() => {
        document.title = originalTitle;
      }, 500);
    });
  }

  if (btnExportAllClassPdfs) {
    btnExportAllClassPdfs.addEventListener("click", exportAllClassPdfsZip);
  }

  if (btnExportAllTeacherPdfs) {
    btnExportAllTeacherPdfs.addEventListener("click", exportAllTeacherPdfsZip);
  }

  // Backup Export
  btnExport.addEventListener("click", () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `aerosched_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  });

  // Backup Import
  btnImportTrigger.addEventListener("click", () => {
    importFile.click();
  });

  importFile.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed && parsed.timetable && parsed.teachers && parsed.subjects) {
          pushStateToHistory();
          state = {
            classes: parsed.classes || [...CLASS_LIST],
            teachers: parsed.teachers,
            subjects: parsed.subjects,
            timetable: parsed.timetable,
            teacherSettings: parsed.teacherSettings || {},
            ignoredConflicts: parsed.ignoredConflicts || [],
            conflicts: []
          };
          
          // Guarantee teacherSettings exist
          state.teachers.forEach(t => {
            if (!state.teacherSettings[t]) state.teacherSettings[t] = { maxLoad: 24 };
          });

          recalculateConflicts();
          saveToLocalStorage();
          populateDropdowns();
          renderApp();
          alert("Backup successfully restored!");
        } else {
          alert("Invalid backup file format. Missing core datasets.");
        }
      } catch (err) {
        alert("Failed to parse JSON backup file.");
      }
    };
    reader.readAsText(file);
    e.target.value = ""; // clear selector
  });

  if (btnToggleSidebar) {
    btnToggleSidebar.addEventListener("click", () => {
      const isCollapsed = localStorage.getItem("aerosched_sidebar_collapsed") === "true";
      localStorage.setItem("aerosched_sidebar_collapsed", !isCollapsed);
      applySidebarState();
    });
  }

  if (btnUndo) {
    btnUndo.addEventListener("click", undo);
  }
  if (btnRedo) {
    btnRedo.addEventListener("click", redo);
  }

  // Cross-tab real-time state sync
  window.addEventListener("storage", (e) => {
    if (e.key === "aerosched_state") {
      loadFromLocalStorage();
      loadHistoryFromLocalStorage();
      recalculateConflicts();
      populateDropdowns();
      renderApp();
    } else if (e.key === "aerosched_sidebar_collapsed") {
      applySidebarState();
    }
  });

  // AI Assistant Event Listeners
  if (btnAiResolveAll) {
    btnAiResolveAll.addEventListener("click", () => {
      openAiResolverModal("all");
    });
  }
  if (aiModalClose) {
    aiModalClose.addEventListener("click", () => aiResolverModal.classList.remove("open"));
  }
  if (btnAiModalClose) {
    btnAiModalClose.addEventListener("click", () => aiResolverModal.classList.remove("open"));
  }
  if (aiProviderSelect) {
    aiProviderSelect.addEventListener("change", (e) => {
      const provider = e.target.value;
      localStorage.setItem("aerosched_ai_provider", provider);
      if (geminiSettingsGroup) {
        geminiSettingsGroup.style.display = provider === "gemini" ? "flex" : "none";
      }
    });
  }
  if (geminiApiKeyInput) {
    geminiApiKeyInput.addEventListener("input", (e) => {
      localStorage.setItem("aerosched_gemini_api_key", e.target.value.trim());
    });
  }
  if (geminiModelSelect) {
    geminiModelSelect.addEventListener("change", (e) => {
      localStorage.setItem("aerosched_gemini_model", e.target.value);
    });
  }
  if (aiGuidelinesInput) {
    aiGuidelinesInput.addEventListener("input", (e) => {
      localStorage.setItem("aerosched_ai_guidelines", e.target.value);
    });
  }
  if (btnAiGenerate) {
    btnAiGenerate.addEventListener("click", generateAiResolutions);
  }
}

function exportTableToCSV(tableId, filename) {
  const table = document.getElementById(tableId);
  if (!table) return;

  const clonedTable = table.cloneNode(true);
  clonedTable.querySelectorAll("button, input, select, .cell-add-btn").forEach(el => el.remove());

  const csvRows = [];
  const rows = clonedTable.querySelectorAll("tr");

  rows.forEach(row => {
    const cols = row.querySelectorAll("th, td");
    const rowData = [];

    cols.forEach(col => {
      let cellText = "";
      const cards = col.querySelectorAll(".cell-entry-card");
      if (cards.length > 0) {
        const cardTexts = Array.from(cards).map(card => {
          const dayBadge = card.querySelector(".entry-day-badge");
          const dayStr = dayBadge ? dayBadge.innerText.trim() + " " : "";
          
          const subjName = card.querySelector(".subj-name") ? card.querySelector(".subj-name").innerText.replace(dayStr.trim(), "").trim() : "";
          const extraName = card.querySelector(".teach-name, .class-name") ? card.querySelector(".teach-name, .class-name").innerText.trim() : "";
          
          return `${dayStr}${subjName} (${extraName})`.trim();
        });
        cellText = cardTexts.join("\n");
      } else {
        if (col.classList.contains("col-break-cell")) {
          const label = col.querySelector(".break-label") ? col.querySelector(".break-label").innerText.trim() : "";
          const time = col.querySelector(".break-time") ? col.querySelector(".break-time").innerText.trim() : "";
          cellText = `${label} (${time})`.trim();
        } else {
          cellText = col.innerText.trim().replace(/\s*\n\s*/g, " ");
        }
      }

      const escaped = cellText.replace(/"/g, '""');
      rowData.push(`"${escaped}"`);
    });

    csvRows.push(rowData.join(","));
  });

  const csvString = csvRows.join("\n");
  const blob = new Blob(["\uFEFF" + csvString], { type: "text/csv;charset=utf-8;" });
  
  if (navigator.msSaveBlob) { // IE 10+
    navigator.msSaveBlob(blob, filename);
  } else {
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
}

function exportAllClassPdfsZip() {
  if (!btnExportAllClassPdfs) return;

  const originalText = btnExportAllClassPdfs.innerHTML;
  btnExportAllClassPdfs.disabled = true;
  btnExportAllClassPdfs.innerHTML = "Preparing ZIP...";

  try {
    const files = state.classes.map(classId => ({
      name: `class_${sanitizeFileName(classId)}_timetable.pdf`,
      data: createClassTimetablePdf(classId)
    }));

    const zipBlob = createZipBlob(files);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(zipBlob);
    link.download = `all_class_timetables_${new Date().toISOString().slice(0, 10)}.zip`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } catch (error) {
    console.error("Failed to export class PDF ZIP", error);
    alert("Failed to export class PDF ZIP. Please try again.");
  } finally {
    btnExportAllClassPdfs.disabled = false;
    btnExportAllClassPdfs.innerHTML = originalText;
  }
}

function exportAllTeacherPdfsZip() {
  if (!btnExportAllTeacherPdfs) return;

  const originalText = btnExportAllTeacherPdfs.innerHTML;
  btnExportAllTeacherPdfs.disabled = true;
  btnExportAllTeacherPdfs.innerHTML = "Preparing ZIP...";

  try {
    const files = state.teachers.map(teacher => ({
      name: `teacher_${sanitizeFileName(teacher)}_schedule.pdf`,
      data: createTeacherSchedulePdf(teacher)
    }));

    const zipBlob = createZipBlob(files);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(zipBlob);
    link.download = `all_teacher_schedules_${new Date().toISOString().slice(0, 10)}.zip`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } catch (error) {
    console.error("Failed to export teacher PDF ZIP", error);
    alert("Failed to export teacher PDF ZIP. Please try again.");
  } finally {
    btnExportAllTeacherPdfs.disabled = false;
    btnExportAllTeacherPdfs.innerHTML = originalText;
  }
}

function createClassTimetablePdf(classId) {
  const pageWidth = 841.89;
  const pageHeight = 595.28;
  const margin = 28;
  const headerHeight = 58;
  const tableTop = margin + headerHeight;
  const rowHeight = 74;
  const dayColWidth = 56;
  const breakColWidth = 44;
  const periodColWidth = (pageWidth - (margin * 2) - dayColWidth - (breakColWidth * 2)) / 8;
  const columns = [
    { label: "Day", width: dayColWidth },
    { label: "P1\n07:35-08:15", width: periodColWidth, period: 1 },
    { label: "P2\n08:15-08:55", width: periodColWidth, period: 2 },
    { label: "Breakfast\n08:55-09:30", width: breakColWidth, break: true },
    { label: "P3\n09:30-10:10", width: periodColWidth, period: 3 },
    { label: "P4\n10:10-10:50", width: periodColWidth, period: 4 },
    { label: "P5\n10:50-11:30", width: periodColWidth, period: 5 },
    { label: "Break\n11:30-11:40", width: breakColWidth, break: true },
    { label: "P6\n11:40-12:20", width: periodColWidth, period: 6 },
    { label: "P7\n12:20-01:00", width: periodColWidth, period: 7 },
    { label: "P8\n01:00-01:40", width: periodColWidth, period: 8 }
  ];

  const lines = [];
  const add = (cmd) => lines.push(cmd);
  const drawRect = (x, yTop, width, height) => {
    add(`${num(x)} ${num(pageHeight - yTop - height)} ${num(width)} ${num(height)} re S`);
  };
  const drawText = (text, x, yTop, size = 8, font = "F1") => {
    add(`BT /${font} ${size} Tf ${num(x)} ${num(pageHeight - yTop)} Td (${pdfEscape(text)}) Tj ET`);
  };
  const drawWrappedText = (text, x, yTop, maxWidth, size = 7, maxLines = 5) => {
    wrapPdfText(text, maxWidth, size).slice(0, maxLines).forEach((line, idx) => {
      drawText(line, x, yTop + (idx * (size + 2)), size);
    });
  };

  add("0.1 0.15 0.25 RG");
  add("0.55 w");
  drawText("Eklavya Model Residential School, Barwani, M.P.", margin, margin + 4, 15, "F2");
  drawText(`Class Timetable: ${getClassDisplayName(classId)}`, margin, margin + 25, 12, "F2");
  drawText("Session: 2026-27", pageWidth - margin - 92, margin + 25, 9);

  let x = margin;
  columns.forEach(col => {
    drawRect(x, tableTop, col.width, 34);
    drawWrappedText(col.label, x + 4, tableTop + 11, col.width - 8, col.break ? 6 : 7, 2);
    x += col.width;
  });

  DAYS.forEach((day, dayIdx) => {
    const y = tableTop + 34 + (dayIdx * rowHeight);
    x = margin;

    columns.forEach(col => {
      drawRect(x, y, col.width, rowHeight);
      if (col.label === "Day") {
        drawText(getShortDayName(day), x + 10, y + 34, 9, "F2");
      } else if (col.break) {
        drawWrappedText(col.label.split("\n")[0], x + 7, y + 32, col.width - 10, 7, 1);
      } else {
        const entries = state.timetable[classId]?.[day]?.[col.period] || [];
        const text = entries.length
          ? entries.map(entry => `${formatSubjectDisplayName(entry.subject)} - ${entry.teacher}`).join(" / ")
          : "";
        drawWrappedText(text, x + 4, y + 12, col.width - 8, 6.5, 7);
      }
      x += col.width;
    });
  });

  return buildPdfBytes(lines.join("\n"), pageWidth, pageHeight);
}

function createTeacherSchedulePdf(teacherName) {
  const pageWidth = 841.89;
  const pageHeight = 595.28;
  const margin = 28;
  const headerHeight = 58;
  const tableTop = margin + headerHeight;
  const rowHeight = 74;
  const dayColWidth = 56;
  const breakColWidth = 44;
  const periodColWidth = (pageWidth - (margin * 2) - dayColWidth - (breakColWidth * 2)) / 8;
  const teacherLoads = calculateTeacherLoads();
  const columns = [
    { label: "Day", width: dayColWidth },
    { label: "P1\n07:35-08:15", width: periodColWidth, period: 1 },
    { label: "P2\n08:15-08:55", width: periodColWidth, period: 2 },
    { label: "Breakfast\n08:55-09:30", width: breakColWidth, break: true },
    { label: "P3\n09:30-10:10", width: periodColWidth, period: 3 },
    { label: "P4\n10:10-10:50", width: periodColWidth, period: 4 },
    { label: "P5\n10:50-11:30", width: periodColWidth, period: 5 },
    { label: "Break\n11:30-11:40", width: breakColWidth, break: true },
    { label: "P6\n11:40-12:20", width: periodColWidth, period: 6 },
    { label: "P7\n12:20-01:00", width: periodColWidth, period: 7 },
    { label: "P8\n01:00-01:40", width: periodColWidth, period: 8 }
  ];

  const lines = [];
  const add = (cmd) => lines.push(cmd);
  const drawRect = (x, yTop, width, height) => {
    add(`${num(x)} ${num(pageHeight - yTop - height)} ${num(width)} ${num(height)} re S`);
  };
  const drawText = (text, x, yTop, size = 8, font = "F1") => {
    add(`BT /${font} ${size} Tf ${num(x)} ${num(pageHeight - yTop)} Td (${pdfEscape(text)}) Tj ET`);
  };
  const drawWrappedText = (text, x, yTop, maxWidth, size = 7, maxLines = 5) => {
    wrapPdfText(text, maxWidth, size).slice(0, maxLines).forEach((line, idx) => {
      drawText(line, x, yTop + (idx * (size + 2)), size);
    });
  };

  add("0.1 0.15 0.25 RG");
  add("0.55 w");
  drawText("Eklavya Model Residential School, Barwani, M.P.", margin, margin + 4, 15, "F2");
  drawText(`Teacher Schedule: ${teacherName}`, margin, margin + 25, 12, "F2");
  drawText(`Weekly Periods: ${teacherLoads[teacherName] || 0}`, pageWidth - margin - 110, margin + 25, 9);

  let x = margin;
  columns.forEach(col => {
    drawRect(x, tableTop, col.width, 34);
    drawWrappedText(col.label, x + 4, tableTop + 11, col.width - 8, col.break ? 6 : 7, 2);
    x += col.width;
  });

  DAYS.forEach((day, dayIdx) => {
    const y = tableTop + 34 + (dayIdx * rowHeight);
    x = margin;

    columns.forEach(col => {
      drawRect(x, y, col.width, rowHeight);
      if (col.label === "Day") {
        drawText(getShortDayName(day), x + 10, y + 34, 9, "F2");
      } else if (col.break) {
        drawWrappedText(col.label.split("\n")[0], x + 7, y + 32, col.width - 10, 7, 1);
      } else {
        const text = getTeacherSlotText(teacherName, day, col.period);
        drawWrappedText(text, x + 4, y + 12, col.width - 8, 6.5, 7);
      }
      x += col.width;
    });
  });

  return buildPdfBytes(lines.join("\n"), pageWidth, pageHeight);
}

function getTeacherSlotText(teacherName, day, period) {
  const groupedBySubject = {};

  Object.keys(state.timetable).forEach(classId => {
    const entries = state.timetable[classId]?.[day]?.[period] || [];
    entries.forEach(entry => {
      if (entry.teacher === teacherName) {
        if (!groupedBySubject[entry.subject]) groupedBySubject[entry.subject] = [];
        groupedBySubject[entry.subject].push(classId);
      }
    });
  });

  return Object.keys(groupedBySubject).sort().map(subject => {
    const classNames = groupedBySubject[subject]
      .sort((a, b) => CLASS_LIST.indexOf(a) - CLASS_LIST.indexOf(b))
      .join(", ");
    return `${formatSubjectDisplayName(subject)} - ${classNames}`;
  }).join(" / ");
}

function buildPdfBytes(content, pageWidth, pageHeight) {
  const encoder = new TextEncoder();
  const contentBytes = encoder.encode(content);
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(pageWidth)} ${num(pageHeight)}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    `<< /Length ${contentBytes.length} >>\nstream\n${content}\nendstream`
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((obj, idx) => {
    offsets.push(encoder.encode(pdf).length);
    pdf += `${idx + 1} 0 obj\n${obj}\nendobj\n`;
  });

  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return encoder.encode(pdf);
}

function createZipBlob(files) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  files.forEach(file => {
    const nameBytes = encoder.encode(file.name);
    const data = file.data instanceof Uint8Array ? file.data : encoder.encode(file.data);
    const crc = crc32(data);
    const mod = getDosDateTime(new Date());

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(localHeader.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(10, mod.time, true);
    localView.setUint16(12, mod.date, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, data.length, true);
    localView.setUint32(22, data.length, true);
    localView.setUint16(26, nameBytes.length, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const centralView = new DataView(centralHeader.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint16(12, mod.time, true);
    centralView.setUint16(14, mod.date, true);
    centralView.setUint32(16, crc, true);
    centralView.setUint32(20, data.length, true);
    centralView.setUint32(24, data.length, true);
    centralView.setUint16(28, nameBytes.length, true);
    centralView.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  });

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const endRecord = new Uint8Array(22);
  const endView = new DataView(endRecord.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, files.length, true);
  endView.setUint16(10, files.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, offset, true);

  return new Blob([...localParts, ...centralParts, endRecord], { type: "application/zip" });
}

function crc32(bytes) {
  if (!crc32.table) {
    crc32.table = Array.from({ length: 256 }, (_, n) => {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      return c >>> 0;
    });
  }

  let crc = 0xffffffff;
  bytes.forEach(byte => {
    crc = crc32.table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  });
  return (crc ^ 0xffffffff) >>> 0;
}

function getDosDateTime(date) {
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
    date: ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
  };
}

function wrapPdfText(text, maxWidth, fontSize) {
  if (!text) return [];
  const approxCharWidth = fontSize * 0.47;
  const maxChars = Math.max(8, Math.floor(maxWidth / approxCharWidth));
  const words = String(text).replace(/[^\x20-\x7E]/g, " ").split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";

  words.forEach(word => {
    const next = line ? `${line} ${word}` : word;
    if (next.length <= maxChars) {
      line = next;
    } else {
      if (line) lines.push(line);
      line = word.length > maxChars ? `${word.slice(0, maxChars - 3)}...` : word;
    }
  });

  if (line) lines.push(line);
  return lines;
}

function getClassDisplayName(classId) {
  const opt = Array.from(selectClass.options).find(option => option.value === classId);
  return opt ? opt.textContent : classId;
}

function sanitizeFileName(value) {
  return String(value).replace(/[^a-z0-9_-]+/gi, "_").replace(/^_+|_+$/g, "").toLowerCase();
}

function pdfEscape(value) {
  return String(value)
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function num(value) {
  return Number(value).toFixed(2).replace(/\.00$/, "");
}

// ==========================================
// AI Scheduling Assistant Helper Functions
// ==========================================

function findQualifiedTeachers(subject) {
  const qualified = new Set();
  const subjLower = subject.toLowerCase();

  // 1. Check existing assignments
  Object.keys(state.timetable).forEach(classId => {
    const classData = state.timetable[classId];
    if (!classData) return;
    DAYS.forEach(day => {
      const dayData = classData[day];
      if (!dayData) return;
      PERIODS.forEach(period => {
        const entries = dayData[period] || [];
        entries.forEach(e => {
          if (e.subject === subject && e.teacher) {
            qualified.add(e.teacher);
          }
        });
      });
    });
  });

  // 2. Check names for keywords
  state.teachers.forEach(teacher => {
    const tLower = teacher.toLowerCase();
    if (
      ((subjLower === "mathematics" || subjLower === "maths") && (tLower.includes("math") || tLower.includes("mth"))) ||
      ((subjLower === "computer science" || subjLower === "cs") && (tLower.includes("cs") || tLower.includes("computer") || tLower.includes("inf"))) ||
      (subjLower === "chemistry" && tLower.includes("chem")) ||
      ((subjLower === "physics") && (tLower.includes("phys") || tLower.includes("phy"))) ||
      (subjLower === "biology" && tLower.includes("bio")) ||
      (subjLower === "hindi" && tLower.includes("hindi")) ||
      (subjLower === "english" && tLower.includes("eng")) ||
      ((subjLower === "sanskrit") && (tLower.includes("skt") || tLower.includes("sans"))) ||
      ((subjLower === "sst" || subjLower === "social science" || subjLower === "history" || subjLower === "geography") && (tLower.includes("sst") || tLower.includes("hist") || tLower.includes("geo") || tLower.includes("sst"))) ||
      (subjLower === "economics" && tLower.includes("econ")) ||
      (subjLower === "science" && (tLower.includes("sci") || tLower.includes("chem") || tLower.includes("phys") || tLower.includes("bio"))) ||
      (subjLower === "music" && tLower.includes("music")) ||
      ((subjLower === "physical education") && (tLower.includes("pet") || tLower.includes("pe"))) ||
      (subjLower === "library" && tLower.includes("librar")) ||
      (subjLower === "arts" && tLower.includes("art"))
    ) {
      qualified.add(teacher);
    }
  });

  return Array.from(qualified);
}

function isTeacherFree(teacher, day, period) {
  let free = true;
  Object.keys(state.timetable).forEach(classId => {
    const classData = state.timetable[classId];
    if (!classData) return;
    const dayData = classData[day];
    if (!dayData) return;
    const entries = dayData[period] || [];
    entries.forEach(e => {
      if (e.teacher === teacher) {
        free = false;
      }
    });
  });
  return free;
}

function solveSingleConflict(conflict) {
  const { teacher, day, period, occurrences } = conflict;
  const solutions = [];

  occurrences.forEach((occ, occIdx) => {
    // 1. Substitution strategy
    const qualified = findQualifiedTeachers(occ.subject);
    qualified.forEach(altTeacher => {
      if (altTeacher !== teacher && isTeacherFree(altTeacher, day, period)) {
        solutions.push({
          description: `Replace double-booked ${teacher} with ${altTeacher} for ${occ.classId} (${formatSubjectDisplayName(occ.subject)}) on ${day} Period ${period}.`,
          actions: [
            {
              type: "UPDATE",
              classId: occ.classId,
              day: day,
              period: period,
              subject: occ.subject,
              teacher: altTeacher
            }
          ]
        });
      }
    });

    // 2. Slot Swap strategy (swap within the same day)
    PERIODS.forEach(otherPeriod => {
      if (otherPeriod === period) return;
      
      const currentClassEntries = state.timetable[occ.classId]?.[day]?.[otherPeriod] || [];
      if (currentClassEntries.length === 0) {
        // Empty slot - move assignment
        if (isTeacherFree(teacher, day, otherPeriod)) {
          solutions.push({
            description: `Move ${teacher}'s ${formatSubjectDisplayName(occ.subject)} class for ${occ.classId} to the empty slot at Period ${otherPeriod} on ${day}.`,
            actions: [
              {
                type: "SWAP",
                classId: occ.classId,
                day: day,
                period: period,
                targetPeriod: otherPeriod
              }
            ]
          });
        }
      } else {
        // Swap slots
        currentClassEntries.forEach(otherEntry => {
          const teacherFreeAtAlt = isTeacherFree(teacher, day, otherPeriod);
          const otherTeacherFreeAtOrig = isTeacherFree(otherEntry.teacher, day, period);

          if (teacherFreeAtAlt && otherTeacherFreeAtOrig) {
            solutions.push({
              description: `Swap Period ${period} (${formatSubjectDisplayName(occ.subject)} - ${teacher}) with Period ${otherPeriod} (${formatSubjectDisplayName(otherEntry.subject)} - ${otherEntry.teacher}) in Class ${occ.classId} on ${day}.`,
              actions: [
                {
                  type: "SWAP",
                  classId: occ.classId,
                  day: day,
                  period: period,
                  targetPeriod: otherPeriod
                }
              ]
            });
          }
        });
      }
    });
  });

  return solutions.slice(0, 3);
}

function runLocalHeuristicSolver(targetConflictKey) {
  let targets = [];
  if (targetConflictKey === "all") {
    targets = state.conflicts;
  } else {
    const [teacher, day, period] = targetConflictKey.split('|');
    const specific = state.conflicts.find(c => c.teacher === teacher && c.day === day && c.period === parseInt(period));
    if (specific) targets.push(specific);
  }

  if (targets.length === 0) return [];

  const allResolutions = [];
  targets.forEach(conflict => {
    allResolutions.push(...solveSingleConflict(conflict));
  });

  return allResolutions;
}

function serializeTimetableForAi() {
  const list = [];
  Object.keys(state.timetable).forEach(classId => {
    const classData = state.timetable[classId];
    if (!classData) return;
    DAYS.forEach(day => {
      const dayData = classData[day];
      if (!dayData) return;
      PERIODS.forEach(period => {
        const entries = dayData[period] || [];
        entries.forEach(e => {
          if (e.subject && e.teacher) {
            list.push({
              classId,
              day,
              period,
              subject: e.subject,
              teacher: e.teacher
            });
          }
        });
      });
    });
  });
  return list;
}

function buildGeminiPrompt(targetConflictKey, compactTimetable, guidelines) {
  let conflictContext = "";
  if (targetConflictKey === "all") {
    conflictContext = "Resolve all active conflicts. Here are the active conflicts:\n" + 
      JSON.stringify(state.conflicts, null, 2);
  } else {
    const [teacher, day, period] = targetConflictKey.split('|');
    const specificConflict = state.conflicts.find(c => c.teacher === teacher && c.day === day && c.period === parseInt(period));
    conflictContext = `Focus specifically on resolving the following conflict (double-booking):\n${JSON.stringify(specificConflict, null, 2)}`;
  }

  return `You are an expert AI school scheduling assistant. Your job is to resolve class timetable conflicts (double-bookings) in the school schedule.
Here is the list of all teachers: ${JSON.stringify(state.teachers)}
Here is the list of all subjects: ${JSON.stringify(state.subjects)}
Here is the current timetable as a list of assignments:
${JSON.stringify(compactTimetable, null, 2)}

${conflictContext}

${guidelines ? `Custom constraints and instructions from the user to follow:\n${guidelines}\n` : ""}

We need to resolve this double-booking. A teacher cannot teach two different classes at the same time, unless they are combined classes of the same grade and subject.
Provide 1 to 3 distinct resolution strategies. Each strategy must fully resolve the conflict without introducing any new conflicts (such as double-booking other teachers or scheduling a teacher during a slot they are already occupied).

Resolution strategies can involve:
1. "UPDATE": Assigning a different qualified teacher to one of the conflicting slots (substitute).
2. "SWAP": Swapping periods within a class schedule.
3. "DELETE": Deleting an assignment if necessary (less preferred, try to update or swap first).

Format your response strictly as JSON that matches the following structure:
{
  "resolutions": [
    {
      "description": "Short explanation of this resolution strategy",
      "actions": [
        {
          "type": "UPDATE",
          "classId": "6-A",
          "day": "Monday",
          "period": 4,
          "subject": "Mathematics",
          "teacher": "Atul Shrivastava (TGT Maths)"
        }
      ]
    }
  ]
}

Note: For a "SWAP" action type:
- "classId", "day", "period" specify the source slot.
- "targetPeriod" specifies the period to swap with.
- It will swap the entire contents of (day, period) and (day, targetPeriod) in Class "classId".
- All fields in actions must be present where applicable.

Provide ONLY the JSON response without any Markdown wrapper (no \`\`\`json blocks).`;
}

async function callGeminiApiSolver(targetConflictKey, apiKey, model, guidelines) {
  const timetable = serializeTimetableForAi();
  const prompt = buildGeminiPrompt(targetConflictKey, timetable, guidelines);
  
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [{
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API Error (HTTP ${response.status}): ${errText}`);
  }

  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Empty response received from Gemini model.");
  }

  try {
    const parsed = JSON.parse(text);
    if (!parsed.resolutions || !Array.isArray(parsed.resolutions)) {
      throw new Error("Invalid response format: missing 'resolutions' array.");
    }
    return parsed.resolutions;
  } catch (e) {
    console.error("Failed to parse Gemini response text:", text, e);
    throw new Error("Failed to parse Gemini response as JSON: " + e.message);
  }
}

function openAiResolverModal(filterConflictKey = null) {
  aiSolutionsList.innerHTML = "";
  aiSolutionsContainer.style.display = "none";
  aiLoaderContainer.style.display = "none";

  const savedProvider = localStorage.getItem("aerosched_ai_provider") || "local";
  const savedKey = localStorage.getItem("aerosched_gemini_api_key") || "";
  const savedModel = localStorage.getItem("aerosched_gemini_model") || "gemini-2.5-flash";
  const savedGuidelines = localStorage.getItem("aerosched_ai_guidelines") || "";

  if (aiProviderSelect) aiProviderSelect.value = savedProvider;
  if (geminiApiKeyInput) geminiApiKeyInput.value = savedKey;
  if (geminiModelSelect) geminiModelSelect.value = savedModel;
  if (aiGuidelinesInput) aiGuidelinesInput.value = savedGuidelines;

  if (geminiSettingsGroup) {
    geminiSettingsGroup.style.display = savedProvider === "gemini" ? "flex" : "none";
  }

  if (aiConflictSelect) {
    aiConflictSelect.innerHTML = "";
    
    const optAll = document.createElement("option");
    optAll.value = "all";
    optAll.textContent = `All Active Conflicts (${state.conflicts.length})`;
    aiConflictSelect.appendChild(optAll);

    state.conflicts.forEach(c => {
      const opt = document.createElement("option");
      opt.value = `${c.teacher}|${c.day}|${c.period}`;
      const classNames = c.occurrences.map(o => o.classId).join(" & ");
      opt.textContent = `Clash: ${c.teacher} on ${c.day} Period ${c.period} (${classNames})`;
      aiConflictSelect.appendChild(opt);
    });

    if (filterConflictKey && state.conflicts.some(c => `${c.teacher}|${c.day}|${c.period}` === filterConflictKey)) {
      aiConflictSelect.value = filterConflictKey;
    } else {
      aiConflictSelect.value = "all";
    }
  }

  if (aiResolverModal) {
    aiResolverModal.classList.add("open");
  }
}

async function generateAiResolutions() {
  const provider = aiProviderSelect.value;
  const targetConflictKey = aiConflictSelect.value;

  aiLoaderContainer.style.display = "flex";
  aiSolutionsContainer.style.display = "none";
  aiSolutionsList.innerHTML = "";
  btnAiGenerate.disabled = true;

  try {
    let resolutions = [];
    if (provider === "local") {
      aiLoaderText.textContent = "Running offline scheduling heuristics...";
      await new Promise(r => setTimeout(r, 600));
      resolutions = runLocalHeuristicSolver(targetConflictKey);
    } else {
      const apiKey = geminiApiKeyInput.value.trim();
      const model = geminiModelSelect.value;
      const guidelines = aiGuidelinesInput.value;

      if (!apiKey) {
        throw new Error("Gemini API Key is required. Please obtain a key or switch to the Local Heuristic Engine.");
      }

      aiLoaderText.textContent = `Connecting to Gemini (${model})...`;
      resolutions = await callGeminiApiSolver(targetConflictKey, apiKey, model, guidelines);
    }

    aiLoaderContainer.style.display = "none";
    btnAiGenerate.disabled = false;

    renderAiResolutions(resolutions);
  } catch (error) {
    aiLoaderContainer.style.display = "none";
    btnAiGenerate.disabled = false;
    
    aiSolutionsContainer.style.display = "flex";
    aiSolutionsList.innerHTML = `
      <div style="background-color: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.25); color: #991b1b; padding: 12px; border-radius: var(--radius-md); font-size: 13px; line-height: 1.4;">
        <strong>Error generating solutions:</strong><br>
        ${escapeHtml(error.message)}
      </div>
    `;
  }
}

function renderAiResolutions(resolutions) {
  aiSolutionsContainer.style.display = "flex";
  aiSolutionsList.innerHTML = "";

  if (!resolutions || resolutions.length === 0) {
    const isClean = state.conflicts.length === 0;
    aiSolutionsList.innerHTML = `
      <div class="empty-state" style="padding: 20px 0;">
        <p style="font-size: 13px; color: var(--text-muted);">${isClean ? "No active conflicts detected. Schedule is clean! ✨" : "No resolution options found. Try manual scheduling."}</p>
      </div>
    `;
    return;
  }

  resolutions.forEach((resolution, index) => {
    const card = document.createElement("div");
    card.className = "ai-resolution-card";

    let diffHtml = '<div class="ai-diff-grid">';
    resolution.actions.forEach(action => {
      if (action.type === "UPDATE") {
        const beforeEntries = state.timetable[action.classId]?.[action.day]?.[action.period] || [];
        const beforeString = beforeEntries.map(e => `${e.teacher} (${formatSubjectDisplayName(e.subject)})`).join(", ") || "Empty Slot";
        
        diffHtml += `
          <div class="ai-diff-item">
            <div class="ai-diff-before">
              <span style="font-weight: 700; font-size: 10px; opacity: 0.85; text-transform: uppercase;">Class ${action.classId} (${action.day} P${action.period})</span>
              <span>${escapeHtml(beforeString)}</span>
            </div>
            <div class="ai-diff-arrow">→</div>
            <div class="ai-diff-after">
              <span style="font-weight: 700; font-size: 10px; opacity: 0.85; text-transform: uppercase;">Class ${action.classId} (${action.day} P${action.period})</span>
              <span>${escapeHtml(action.teacher)} (${formatSubjectDisplayName(action.subject)})</span>
            </div>
          </div>
        `;
      } else if (action.type === "SWAP") {
        const classId = action.classId;
        const day = action.day;
        const period1 = action.period;
        const period2 = action.targetPeriod;

        const entries1 = state.timetable[classId]?.[day]?.[period1] || [];
        const entries2 = state.timetable[classId]?.[day]?.[period2] || [];

        const str1 = entries1.map(e => `${e.teacher} (${formatSubjectDisplayName(e.subject)})`).join(", ") || "Empty Slot";
        const str2 = entries2.map(e => `${e.teacher} (${formatSubjectDisplayName(e.subject)})`).join(", ") || "Empty Slot";

        diffHtml += `
          <div class="ai-diff-item" style="grid-template-columns: 1fr auto 1fr;">
            <div class="ai-diff-before" style="background-color: rgba(99, 102, 241, 0.05); border-color: rgba(99, 102, 241, 0.2); color: var(--text-primary);">
              <span style="font-weight: 700; font-size: 10px; opacity: 0.85; text-transform: uppercase;">Class ${classId} (${day} P${period1})</span>
              <span>${escapeHtml(str1)}</span>
            </div>
            <div class="ai-diff-arrow">⇄</div>
            <div class="ai-diff-before" style="background-color: rgba(99, 102, 241, 0.05); border-color: rgba(99, 102, 241, 0.2); color: var(--text-primary);">
              <span style="font-weight: 700; font-size: 10px; opacity: 0.85; text-transform: uppercase;">Class ${classId} (${day} P${period2})</span>
              <span>${escapeHtml(str2)}</span>
            </div>
          </div>
        `;
      } else if (action.type === "DELETE") {
        const beforeEntries = state.timetable[action.classId]?.[action.day]?.[action.period] || [];
        const beforeString = beforeEntries.map(e => `${e.teacher} (${formatSubjectDisplayName(e.subject)})`).join(", ") || "Empty Slot";

        diffHtml += `
          <div class="ai-diff-item">
            <div class="ai-diff-before">
              <span style="font-weight: 700; font-size: 10px; opacity: 0.85; text-transform: uppercase;">Class ${action.classId} (${action.day} P${action.period})</span>
              <span>${escapeHtml(beforeString)}</span>
            </div>
            <div class="ai-diff-arrow">→</div>
            <div class="ai-diff-after" style="background-color: rgba(239, 68, 68, 0.08); border-color: rgba(239, 68, 68, 0.25); color: #991b1b;">
              <span style="font-weight: 700; font-size: 10px; opacity: 0.85; text-transform: uppercase;">Class ${action.classId} (${action.day} P${action.period})</span>
              <span>Deleted Assignment</span>
            </div>
          </div>
        `;
      }
    });
    diffHtml += '</div>';

    card.innerHTML = `
      <div class="ai-resolution-desc">
        <strong>Option ${index + 1}:</strong> ${escapeHtml(resolution.description)}
      </div>
      ${diffHtml}
      <button class="btn-apply-resolution" data-index="${index}">Apply Option ${index + 1}</button>
    `;

    card.querySelector(".btn-apply-resolution").addEventListener("click", () => {
      applyAiResolution(resolution.actions, resolution.description);
    });

    aiSolutionsList.appendChild(card);
  });
}

function applyAiResolution(actions, description) {
  pushStateToHistory();

  actions.forEach(action => {
    const classId = action.classId;
    const day = action.day;
    const period = action.period;

    if (action.type === "UPDATE") {
      if (!state.timetable[classId]) state.timetable[classId] = {};
      if (!state.timetable[classId][day]) state.timetable[classId][day] = {};
      if (!state.timetable[classId][day][period]) state.timetable[classId][day][period] = [];

      const entries = state.timetable[classId][day][period];
      const idx = entries.findIndex(e => e.subject === action.subject || e.teacher === action.teacher);
      
      if (idx !== -1) {
        entries[idx] = { subject: action.subject || entries[idx].subject, teacher: action.teacher };
      } else {
        entries.push({ subject: action.subject, teacher: action.teacher });
      }
    } else if (action.type === "DELETE") {
      if (state.timetable[classId]?.[day]?.[period]) {
        state.timetable[classId][day][period] = state.timetable[classId][day][period].filter(
          e => e.subject !== action.subject || e.teacher !== action.teacher
        );

        if (state.timetable[classId][day][period].length === 0) {
          delete state.timetable[classId][day][period];
        }
        if (Object.keys(state.timetable[classId][day]).length === 0) {
          delete state.timetable[classId][day];
        }
        if (Object.keys(state.timetable[classId]).length === 0) {
          delete state.timetable[classId];
        }
      }
    } else if (action.type === "SWAP") {
      const targetPeriod = action.targetPeriod;
      const targetDay = action.targetDay || day;

      if (!state.timetable[classId]) state.timetable[classId] = {};
      if (!state.timetable[classId][day]) state.timetable[classId][day] = {};
      if (!state.timetable[classId][targetDay]) state.timetable[classId][targetDay] = {};

      const temp = state.timetable[classId][day][period] || [];
      state.timetable[classId][day][period] = state.timetable[classId][targetDay][targetPeriod] || [];
      state.timetable[classId][targetDay][targetPeriod] = temp;

      if (state.timetable[classId][day][period].length === 0) {
        delete state.timetable[classId][day][period];
      }
      if (state.timetable[classId][targetDay][targetPeriod].length === 0) {
        delete state.timetable[classId][targetDay][targetPeriod];
      }
      if (Object.keys(state.timetable[classId][day]).length === 0) {
        delete state.timetable[classId][day];
      }
      if (Object.keys(state.timetable[classId][targetDay]).length === 0) {
        delete state.timetable[classId][targetDay];
      }
      if (Object.keys(state.timetable[classId]).length === 0) {
        delete state.timetable[classId];
      }
    }
  });

  recalculateConflicts();
  saveToLocalStorage();
  renderApp();

  if (aiResolverModal) {
    aiResolverModal.classList.remove("open");
  }

  alert(`Successfully resolved conflict: "${description}"`);
}

// Escape HTML Helper to prevent XSS injection
function escapeHtml(str) {
  if (typeof str !== "string") return str;
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Start
document.addEventListener("DOMContentLoaded", init);
