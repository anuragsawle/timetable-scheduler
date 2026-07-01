// Constants
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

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
  timetable: {},
  teacherSettings: {},
  ignoredConflicts: [],
  conflicts: []
};

// UI Selectors
const viewTitle = document.getElementById("view-title");
const viewSubtitle = document.getElementById("view-subtitle");
const selectDayFilter = document.getElementById("select-day-filter");
const masterTimetableBody = document.getElementById("master-timetable-body");
const conflictsList = document.getElementById("conflicts-list");
const clashBadge = document.getElementById("clash-badge");
const ignoredConflictsList = document.getElementById("ignored-conflicts-list");
const ignoredClashBadge = document.getElementById("ignored-clash-badge");
const statTotalAssignments = document.getElementById("stat-total-assignments");
const statConflictStatus = document.getElementById("stat-conflict-status");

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

// Header Buttons
const btnToggleSidebar = document.getElementById("btn-toggle-sidebar");
const btnUndo = document.getElementById("btn-undo");
const btnRedo = document.getElementById("btn-redo");
const btnExport = document.getElementById("btn-export");
const btnExportCsv = document.getElementById("btn-export-csv");
const btnImportTrigger = document.getElementById("btn-import-trigger");
const importFile = document.getElementById("import-file");
const btnPrint = document.getElementById("btnPrint"); // Re-mapped standard print element if present, or dynamically resolved

// View State
let currentDayFilter = "All"; // "All" or a specific day
let activeEditingCell = { classId: null, period: null };
let editingEntry = null; // Track active edit inside modal: { day, idx }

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

function init() {
  applySidebarState();
  loadFromLocalStorage();
  loadHistoryFromLocalStorage();
  
  if (Object.keys(state.timetable).length === 0) {
    loadDemoData(); // Load demo if empty
  } else {
    recalculateConflicts();
  }

  populateDropdowns();
  setupEventListeners();
  renderApp();
}

function populateDropdowns() {
  // Populate modal select dropdowns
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

function recalculateConflicts() {
  const teacherScheduleMap = {}; // Key: "teacher|day|period" -> Array of { classId, subject }
  const foundConflicts = [];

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

function renderApp() {
  viewTitle.textContent = "Master Schedule Board";
  if (currentDayFilter === "All") {
    viewSubtitle.textContent = "Weekly Master Schedule Matrix";
  } else {
    viewSubtitle.textContent = `${currentDayFilter} Master Schedule Matrix`;
  }

  renderMasterGrid();
  renderConflictsSidebar();
  renderBlankPeriods();
  renderInsights();
}

function renderBlankPeriods() {
  const blankList = document.getElementById("blank-periods-list");
  const blankBadge = document.getElementById("blank-badge");
  if (!blankList || !blankBadge) return;

  blankList.innerHTML = "";
  
  const filterDays = currentDayFilter === "All" ? DAYS : [currentDayFilter];
  const blankEntriesByClass = {};
  let totalBlankCount = 0;

  state.classes.forEach(classId => {
    blankEntriesByClass[classId] = [];
    
    PERIODS.forEach(period => {
      const blankDaysForPeriod = [];
      
      filterDays.forEach(day => {
        const classData = state.timetable[classId] || {};
        const dayData = classData[day] || {};
        const entries = dayData[period] || [];
        if (entries.length === 0) {
          blankDaysForPeriod.push(day);
          totalBlankCount++;
        }
      });

      if (blankDaysForPeriod.length > 0) {
        let dayLabel = "";
        if (currentDayFilter === "All") {
          const hasAllDays = DAYS.every(d => blankDaysForPeriod.includes(d));
          if (hasAllDays) {
            dayLabel = " (Daily)";
          } else {
            const shortDays = blankDaysForPeriod.map(d => d.substring(0, 3)).join(", ");
            dayLabel = ` (${shortDays})`;
          }
        }
        blankEntriesByClass[classId].push(`P${period}${dayLabel}`);
      }
    });
  });

  blankBadge.textContent = totalBlankCount;
  if (totalBlankCount > 0) {
    blankBadge.className = "badge badge-primary";
  } else {
    blankBadge.className = "badge badge-zero";
  }

  let populated = false;
  state.classes.forEach(classId => {
    const list = blankEntriesByClass[classId];
    if (list.length > 0) {
      populated = true;
      const item = document.createElement("div");
      item.className = "conflict-item";
      item.style.borderLeft = "2.5px solid var(--color-primary)";
      item.style.background = "var(--color-primary-light)";
      
      const periodLabel = list.join(", ");
      
      item.innerHTML = `
        <div class="confl-title" style="font-weight: 600; color: var(--text-primary);">${escapeHtml(classId)}</div>
        <div style="font-size: 11px; margin-top: 4px; color: var(--text-muted); line-height: 1.4;">
          Blank Slots: <span style="color: var(--color-primary); font-weight: 600;">${periodLabel}</span>
        </div>
      `;

      item.style.cursor = "pointer";
      item.addEventListener("click", () => {
        const rows = document.querySelectorAll("#master-timetable-table tbody tr");
        rows.forEach(row => {
          if (row.querySelector("td").textContent.trim() === classId) {
            row.scrollIntoView({ behavior: "smooth", block: "center" });
            row.style.outline = "2px solid var(--color-primary)";
            setTimeout(() => {
              row.style.outline = "none";
            }, 2000);
          }
        });
      });

      blankList.appendChild(item);
    }
  });

  if (!populated) {
    blankList.innerHTML = `
      <div class="empty-state" style="padding: 12px 0;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--color-success);"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
        <p style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">All periods assigned!</p>
      </div>
    `;
  }
}

function renderMasterGrid() {
  masterTimetableBody.innerHTML = "";

  state.classes.forEach((classId, classIdx) => {
    const tr = document.createElement("tr");
    tr.className = classIdx % 2 === 0 ? "class-row-even" : "class-row-odd";

    // Class Name Column
    const tdClass = document.createElement("td");
    tdClass.textContent = classId;
    tr.appendChild(tdClass);

    // 8 Periods Columns
    PERIODS.forEach(period => {
      const td = document.createElement("td");
      
      const cellContainer = document.createElement("div");
      cellContainer.className = "timetable-cell";
      
      const safeClassId = classId.replace(/[^a-zA-Z0-9]/g, "");
      cellContainer.id = `cell-${safeClassId}-${period}`;

      // Determine which days to aggregate based on view dropdown filter
      const filterDays = currentDayFilter === "All" ? DAYS : [currentDayFilter];
      const rawEntries = [];
      
      filterDays.forEach(day => {
        const classData = state.timetable[classId] || {};
        const dayData = classData[day] || {};
        const entries = dayData[period] || [];
        
        entries.forEach(entry => {
          rawEntries.push({
            day,
            subject: entry.subject,
            teacher: entry.teacher
          });
        });
      });

      // Group entries by subject and teacher to consolidate days
      const groups = {};
      rawEntries.forEach(entry => {
        const key = `${entry.subject}|${entry.teacher}`;
        if (!groups[key]) {
          groups[key] = [];
        }
        groups[key].push(entry.day);
      });

      const cellEntries = [];
      Object.keys(groups).forEach(key => {
        const [subject, teacher] = key.split('|');
        const occurrenceDays = groups[key];
        
        const uniqueDays = [...new Set(occurrenceDays)];
        uniqueDays.sort((a, b) => DAYS.indexOf(a) - DAYS.indexOf(b));

        const hasAllDays = DAYS.every(d => uniqueDays.includes(d));
        let dayLabel = "";
        let isDaily = false;

        if (hasAllDays) {
          dayLabel = "Daily";
          isDaily = true;
        } else {
          dayLabel = uniqueDays.map(d => d.substring(0, 3)).join(", ");
        }

        cellEntries.push({
          day: dayLabel,
          isDaily: isDaily,
          daysList: uniqueDays,
          subject,
          teacher
        });
      });

      // Sort cellEntries chronologically by first day
      if (currentDayFilter === "All") {
        const dayOrder = { "Monday": 1, "Tuesday": 2, "Wednesday": 3, "Thursday": 4, "Friday": 5, "Saturday": 6, "Daily": 7 };
        cellEntries.sort((a, b) => {
          if (a.isDaily && !b.isDaily) return 1;
          if (!a.isDaily && b.isDaily) return -1;
          const orderA = dayOrder[a.daysList[0]] || 7;
          const orderB = dayOrder[b.daysList[0]] || 7;
          return orderA - orderB;
        });
      }

      if (cellEntries.length > 1) {
        cellContainer.classList.add("has-multiple-entries");
      }

      let hasConflict = false;
      
      const listDiv = document.createElement("div");
      listDiv.className = "cell-entries-list";

      cellEntries.forEach(entry => {
        const card = document.createElement("div");
        card.className = "cell-entry-card";

        // Check if there's an active conflict on any of the scheduled days for this card
        const isConflicting = entry.daysList.some(day => 
          state.conflicts.some(c => 
            c.teacher === entry.teacher && c.day === day && c.period === period && !state.ignoredConflicts.includes(`${c.teacher}|${c.day}|${c.period}`)
          )
        );

        if (isConflicting) {
          hasConflict = true;
          card.classList.add("entry-conflicting");
          card.style.borderLeft = "2.5px solid var(--color-danger)";
          card.style.background = "rgba(244, 63, 94, 0.15)";
        }

        // Only show day label if viewing "All Days"
        const showBadge = currentDayFilter === "All";
        const daySubText = showBadge 
          ? `<div class="entry-day-subtext" style="font-size: 9px; color: ${entry.isDaily ? 'var(--color-success)' : 'var(--text-muted)'}; font-weight: 600; text-transform: uppercase; margin-top: 1px; letter-spacing: 0.5px;">${escapeHtml(entry.day)}</div>` 
          : "";

        card.innerHTML = `
          <div class="subj-name">${escapeHtml(formatSubjectDisplayName(entry.subject))}</div>
          <div class="teach-name">${escapeHtml(entry.teacher)}</div>
          ${daySubText}
        `;
        listDiv.appendChild(card);
      });

      if (hasConflict) {
        cellContainer.classList.add("has-conflict");
      }

      cellContainer.appendChild(listDiv);

      // Edit Button
      const btnAdd = document.createElement("button");
      btnAdd.className = "cell-add-btn";
      btnAdd.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M12 5v14M5 12h14"/></svg> ${cellEntries.length > 0 ? "Edit" : "Assign"}`;
      btnAdd.addEventListener("click", (e) => {
        e.stopPropagation();
        openEditModal(classId, period);
      });
      cellContainer.appendChild(btnAdd);

      // Cell Click triggers edit
      cellContainer.addEventListener("click", () => {
        openEditModal(classId, period);
      });

      td.appendChild(cellContainer);
      tr.appendChild(td);

      // Inject Breakfast Break Column
      if (period === 2) {
        const tdBreak = document.createElement("td");
        tdBreak.className = "col-break-cell";
        tdBreak.innerHTML = `
          <div class="break-cell-content">
            <span class="break-label">Breakfast</span>
            <span class="break-time">08:55 - 09:30</span>
          </div>
        `;
        tr.appendChild(tdBreak);
      }

      // Inject Short Break Column
      if (period === 5) {
        const tdBreak = document.createElement("td");
        tdBreak.className = "col-break-cell";
        tdBreak.innerHTML = `
          <div class="break-cell-content">
            <span class="break-label">Break</span>
            <span class="break-time">11:30 - 11:40</span>
          </div>
        `;
        tr.appendChild(tdBreak);
      }
    });

    masterTimetableBody.appendChild(tr);
  });
}

// Render Conflicts Panel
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

  // Helper to scroll to cell
  const scrollToConflictCell = (c) => {
    const targetClass = c.occurrences[0].classId;
    if (currentDayFilter !== "All" && currentDayFilter !== c.day) {
      currentDayFilter = "All";
      selectDayFilter.value = "All";
      renderApp();
    }

    const safeClassId = targetClass.replace(/[^a-zA-Z0-9]/g, "");
    const targetId = `cell-${safeClassId}-${c.period}`;
    const cellElement = document.getElementById(targetId);
    
    if (cellElement) {
      cellElement.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      
      // Highlight flash effect
      cellElement.style.outline = "3px solid var(--color-primary)";
      cellElement.style.outlineOffset = "2px";
      cellElement.style.boxShadow = "0 0 20px rgba(30, 58, 138, 0.5)";
      
      setTimeout(() => {
        cellElement.style.outline = "none";
        cellElement.style.boxShadow = "none";
      }, 2500);
    }
  };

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

      // Click to scroll
      item.style.cursor = "pointer";
      item.addEventListener("click", (e) => {
        if (e.target.classList.contains("btn-ai-fix-single")) return;
        scrollToConflictCell(c);
      });

      conflictsList.appendChild(item);
    });
  }
}

function renderInsights() {
  let count = 0;
  Object.values(state.timetable).forEach(classData => {
    if (!classData) return;
    DAYS.forEach(day => {
      const dayData = classData[day];
      if (!dayData) return;
      PERIODS.forEach(period => {
        count += (dayData[period] || []).length;
      });
    });
  });

  statTotalAssignments.textContent = count;

  const activeClashCount = state.conflicts.filter(c => {
    const key = `${c.teacher}|${c.day}|${c.period}`;
    return !state.ignoredConflicts.includes(key);
  }).length;

  if (activeClashCount > 0) {
    statConflictStatus.textContent = `${activeClashCount} Clash${activeClashCount > 1 ? 'es' : ''}`;
    statConflictStatus.style.color = "var(--color-danger)";
  } else {
    statConflictStatus.textContent = "Clean Matrix";
    statConflictStatus.style.color = "var(--color-success)";
  }
}

function openEditModal(classId, period) {
  activeEditingCell = { classId, period };
  
  modalTitle.textContent = `Configure Slot`;
  modalDesc.textContent = `${classId} — Period ${period}`;
  
  // Clear all checkboxes and check only the filtered day's checkbox if a specific day filter is active
  const checkboxes = document.querySelectorAll(".modal-day-checkbox");
  checkboxes.forEach(cb => {
    cb.checked = (currentDayFilter !== "All" && cb.value === currentDayFilter);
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

function removeAssignment(day, idx) {
  pushStateToHistory();
  const { classId, period } = activeEditingCell;
  
  if (state.timetable[classId]?.[day]?.[period]) {
    state.timetable[classId][day][period].splice(idx, 1);
    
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

function loadDemoData() {
  pushStateToHistory();
  state.classes = [...CLASS_LIST];
  state.teachers = [...DEFAULT_TEACHERS];
  state.subjects = [...DEFAULT_SUBJECTS];
  state.timetable = {};
  state.teacherSettings = {};
  
  state.teachers.forEach(t => {
    state.teacherSettings[t] = { maxLoad: t.includes("Anurag") ? 18 : t.includes("Vivek") ? 20 : 24 };
  });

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

  recalculateConflicts();
  saveToLocalStorage();
}

function setupEventListeners() {
  // Day filter listener
  selectDayFilter.addEventListener("change", (e) => {
    currentDayFilter = e.target.value;
    renderApp();
  });

  // Modal buttons
  btnAddEntryConfirm.addEventListener("click", addAssignment);
  btnModalClose.addEventListener("click", () => editModal.classList.remove("open"));
  modalClose.addEventListener("click", () => editModal.classList.remove("open"));

  // Day Selector "All" Toggle Button
  btnSelectAllDays.addEventListener("click", () => {
    const checkboxes = document.querySelectorAll(".modal-day-checkbox");
    const allChecked = Array.from(checkboxes).every(cb => cb.checked);
    checkboxes.forEach(cb => cb.checked = !allChecked);
  });

  // Print Board
  const btnPrintElem = document.getElementById("btn-print");
  if (btnPrintElem) {
    btnPrintElem.addEventListener("click", () => {
      window.print();
    });
  }

  // Export CSV
  if (btnExportCsv) {
    btnExportCsv.addEventListener("click", () => {
      const safeDay = currentDayFilter.replace(/\s+/g, "_");
      exportTableToCSV("master-timetable-table", `aerosched_master_board_${safeDay.toLowerCase()}.csv`);
    });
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
          
          state.teachers.forEach(t => {
            if (!state.teacherSettings[t]) state.teacherSettings[t] = { maxLoad: 24 };
          });

          recalculateConflicts();
          saveToLocalStorage();
          populateDropdowns();
          renderApp();
          alert("Backup successfully restored!");
        } else {
          alert("Invalid backup file format.");
        }
      } catch (err) {
        alert("Failed to parse backup.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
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
          const daySubtext = card.querySelector(".entry-day-subtext");
          const dayStr = daySubtext ? daySubtext.innerText.trim() + " " : "";
          
          const subjName = card.querySelector(".subj-name") ? card.querySelector(".subj-name").innerText.trim() : "";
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

function escapeHtml(str) {
  if (typeof str !== "string") return str;
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function runUnitTests() {
  console.log("Running consolidated.js grouping logic unit tests...");
  
  const testRawEntries = [
    { day: "Monday", subject: "Mathematics", teacher: "Rakesh Kumar Yadav" },
    { day: "Tuesday", subject: "Mathematics", teacher: "Rakesh Kumar Yadav" },
    { day: "Wednesday", subject: "Mathematics", teacher: "Rakesh Kumar Yadav" },
    { day: "Thursday", subject: "Mathematics", teacher: "Rakesh Kumar Yadav" },
    { day: "Friday", subject: "Mathematics", teacher: "Rakesh Kumar Yadav" },
    { day: "Saturday", subject: "Mathematics", teacher: "Rakesh Kumar Yadav" },
    { day: "Monday", subject: "Physics", teacher: "Vivek shrotriya" },
    { day: "Wednesday", subject: "Physics", teacher: "Vivek shrotriya" }
  ];

  const groups = {};
  testRawEntries.forEach(entry => {
    const key = `${entry.subject}|${entry.teacher}`;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(entry.day);
  });

  const cellEntries = [];
  Object.keys(groups).forEach(key => {
    const [subject, teacher] = key.split('|');
    const occurrenceDays = groups[key];
    const uniqueDays = [...new Set(occurrenceDays)];
    uniqueDays.sort((a, b) => DAYS.indexOf(a) - DAYS.indexOf(b));

    const hasAllDays = DAYS.every(d => uniqueDays.includes(d));
    let dayLabel = "";
    let isDaily = false;
    if (hasAllDays) {
      dayLabel = "Daily";
      isDaily = true;
    } else {
      dayLabel = uniqueDays.map(d => d.substring(0, 3)).join(", ");
    }

    cellEntries.push({
      day: dayLabel,
      isDaily: isDaily,
      daysList: uniqueDays,
      subject,
      teacher
    });
  });

  const dayOrder = { "Monday": 1, "Tuesday": 2, "Wednesday": 3, "Thursday": 4, "Friday": 5, "Saturday": 6, "Daily": 7 };
  cellEntries.sort((a, b) => {
    if (a.isDaily && !b.isDaily) return 1;
    if (!a.isDaily && b.isDaily) return -1;
    const orderA = dayOrder[a.daysList[0]] || 7;
    const orderB = dayOrder[b.daysList[0]] || 7;
    return orderA - orderB;
  });

  console.log("Resulting cell entries:", cellEntries);

  const mathEntry = cellEntries.find(e => e.subject === "Mathematics");
  if (!mathEntry) {
    console.error("FAIL: Mathematics entry not found");
    return;
  }
  if (mathEntry.day !== "Daily") {
    console.error("FAIL: Math day label mismatch", mathEntry.day);
    return;
  }

  const physEntry = cellEntries.find(e => e.subject === "Physics");
  if (!physEntry) {
    console.error("FAIL: Physics entry not found");
    return;
  }
  if (physEntry.day !== "Mon, Wed") {
    console.error("FAIL: Physics day label mismatch", physEntry.day);
    return;
  }

  console.log("CONSOLIDATED UNIT TESTS PASSED SUCCESSFULLY!");
}

// Run tests if ?test=true is in URL
if (window.location.search.includes("test=true")) {
  runUnitTests();
}

document.addEventListener("DOMContentLoaded", init);
