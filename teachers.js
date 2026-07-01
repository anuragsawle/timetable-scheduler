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
const teachersTimetableBody = document.getElementById("teachers-timetable-body");
const conflictsList = document.getElementById("conflicts-list");
const clashBadge = document.getElementById("clash-badge");
const ignoredConflictsList = document.getElementById("ignored-conflicts-list");
const ignoredClashBadge = document.getElementById("ignored-clash-badge");
const statTotalAssignments = document.getElementById("stat-total-assignments");
const statConflictStatus = document.getElementById("stat-conflict-status");
const btnToggleSidebar = document.getElementById("btn-toggle-sidebar");
const btnUndo = document.getElementById("btn-undo");
const btnRedo = document.getElementById("btn-redo");
const btnExportCsv = document.getElementById("btn-export-csv");
const btnPrint = document.getElementById("btn-print");

// View State
let currentDayFilter = "All"; // "All" or a specific day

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
  renderApp();
  updateUndoRedoButtons();
}

// Redo action
function redo() {
  if (redoStack.length === 0) return;
  undoStack.push(JSON.parse(JSON.stringify(state)));
  state = redoStack.pop();

  saveToLocalStorage();
  saveHistoryToLocalStorage();
  recalculateConflicts();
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

  setupEventListeners();
  renderApp();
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
  viewTitle.textContent = "Teachers Board";
  if (currentDayFilter === "All") {
    viewSubtitle.textContent = "Weekly Teachers Consolidated Grid";
  } else {
    viewSubtitle.textContent = `${currentDayFilter} Teachers Consolidated Grid`;
  }

  renderTeachersGrid();
  renderConflictsSidebar();
  renderInsights();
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

function renderTeachersGrid() {
  teachersTimetableBody.innerHTML = "";

  // Build a map of teacher schedules for rendering
  // Key: teacher -> day -> period -> array of { classId, subject }
  const teacherMap = {};
  state.teachers.forEach(t => {
    teacherMap[t] = {};
    DAYS.forEach(d => {
      teacherMap[t][d] = {};
      PERIODS.forEach(p => {
        teacherMap[t][d][p] = [];
      });
    });
  });

  Object.keys(state.timetable).forEach(classId => {
    const classData = state.timetable[classId];
    if (!classData) return;
    
    DAYS.forEach(day => {
      const dayData = classData[day];
      if (!dayData) return;
      
      PERIODS.forEach(period => {
        const entries = dayData[period] || [];
        entries.forEach(entry => {
          if (teacherMap[entry.teacher]) {
            teacherMap[entry.teacher][day][period].push({
              classId: classId,
              subject: entry.subject
            });
          }
        });
      });
    });
  });

  // Get active teacher workloads
  const teacherLoads = calculateTeacherLoads();

  // Sort teachers alphabetically
  const sortedTeachers = [...state.teachers].sort();

  sortedTeachers.forEach((teacherName, teacherIdx) => {
    const tr = document.createElement("tr");
    tr.className = teacherIdx % 2 === 0 ? "class-row-even" : "class-row-odd";

    // Teacher Name Column (with total scheduled periods badge)
    const tdTeacher = document.createElement("td");
    const load = teacherLoads[teacherName] || 0;
    tdTeacher.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px;">
        <span style="font-weight: 500;">${escapeHtml(teacherName)}</span>
        <span class="badge badge-primary" style="font-size: 9px; padding: 2px 6px; flex-shrink: 0;">${load} Periods</span>
      </div>
    `;
    tr.appendChild(tdTeacher);

    // 8 Periods Columns
    PERIODS.forEach(period => {
      const td = document.createElement("td");
      
      const cellContainer = document.createElement("div");
      cellContainer.className = "timetable-cell";
      
      const safeTeacherId = teacherName.replace(/[^a-zA-Z0-9]/g, "");
      cellContainer.id = `cell-${safeTeacherId}-${period}`;

      // Determine which days to aggregate based on view dropdown filter
      const filterDays = currentDayFilter === "All" ? DAYS : [currentDayFilter];
      const rawEntries = [];
      
      filterDays.forEach(day => {
        const dayData = teacherMap[teacherName][day] || {};
        const entries = dayData[period] || [];
        
        entries.forEach(entry => {
          rawEntries.push({
            day,
            classId: entry.classId,
            subject: entry.subject
          });
        });
      });

      // Group rawEntries by day, gradePrefix, and subject to identify combined classes
      const dailyGroups = {}; // key: "day|gradePrefix|subject" -> Array of classIds
      const getGradePrefix = (classId) => {
        const match = classId.match(/^(\d+)/);
        return match ? match[1] : classId;
      };

      rawEntries.forEach(entry => {
        const grade = getGradePrefix(entry.classId);
        const key = `${entry.day}|${grade}|${entry.subject}`;
        if (!dailyGroups[key]) {
          dailyGroups[key] = [];
        }
        if (!dailyGroups[key].includes(entry.classId)) {
          dailyGroups[key].push(entry.classId);
        }
      });

      // Convert dailyGroups to daily consolidated objects
      const dailyConsolidated = [];
      Object.keys(dailyGroups).forEach(key => {
        const [day, grade, subject] = key.split('|');
        const classes = dailyGroups[key];
        classes.sort(); // Sort classIds alphabetically to ensure identical groupings have identical keys
        const classLabel = classes.join(", ");
        dailyConsolidated.push({
          day,
          subject,
          classLabel
        });
      });

      // Group dailyConsolidated entries by classLabel and subject across days
      const cellEntries = [];
      if (currentDayFilter === "All") {
        const crossDayGroups = {}; // key: "classLabel|subject" -> Array of days
        dailyConsolidated.forEach(entry => {
          const key = `${entry.classLabel}|${entry.subject}`;
          if (!crossDayGroups[key]) {
            crossDayGroups[key] = [];
          }
          if (!crossDayGroups[key].includes(entry.day)) {
            crossDayGroups[key].push(entry.day);
          }
        });

        Object.keys(crossDayGroups).forEach(key => {
          const [classId, subject] = key.split('|');
          const occurrenceDays = crossDayGroups[key];
          
          occurrenceDays.sort((a, b) => DAYS.indexOf(a) - DAYS.indexOf(b));

          const hasAllDays = DAYS.every(d => occurrenceDays.includes(d));
          let dayLabel = "";
          let isDaily = false;

          if (hasAllDays) {
            dayLabel = "Daily";
            isDaily = true;
          } else {
            dayLabel = occurrenceDays.map(d => d.substring(0, 3)).join(", ");
          }

          cellEntries.push({
            day: dayLabel,
            isDaily: isDaily,
            daysList: occurrenceDays,
            classId,
            subject
          });
        });

        // Sort: Mon(1) -> Tue(2) -> Wed(3) -> Thu(4) -> Fri(5) -> Sat(6) -> Daily(7)
        const dayOrder = { "Monday": 1, "Tuesday": 2, "Wednesday": 3, "Thursday": 4, "Friday": 5, "Saturday": 6, "Daily": 7 };
        cellEntries.sort((a, b) => {
          if (a.isDaily && !b.isDaily) return 1;
          if (!a.isDaily && b.isDaily) return -1;
          const orderA = dayOrder[a.daysList[0]] || 7;
          const orderB = dayOrder[b.daysList[0]] || 7;
          return orderA - orderB;
        });
      } else {
        // Single day filter view
        dailyConsolidated.forEach(e => {
          cellEntries.push({
            day: e.day.substring(0, 3),
            isDaily: false,
            daysList: [e.day],
            classId: e.classLabel,
            subject: e.subject
          });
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

        let isConflicting = false;
        // Check if there is an active conflict on any of the scheduled days for this card
        isConflicting = entry.daysList.some(day => 
          state.conflicts.some(c => 
            c.teacher === teacherName && c.day === day && c.period === period && !state.ignoredConflicts.includes(`${c.teacher}|${c.day}|${c.period}`)
          )
        );

        if (isConflicting) {
          hasConflict = true;
          card.classList.add("entry-conflicting");
          card.style.borderLeft = "2.5px solid var(--color-danger)";
          card.style.background = "rgba(244, 63, 94, 0.15)";
        }

        card.innerHTML = `
          <div class="subj-name">${escapeHtml(formatSubjectDisplayName(entry.subject))}</div>
          <div class="class-name">${escapeHtml(entry.classId)}</div>
          <div style="font-size: 9px; color: ${entry.isDaily ? 'var(--color-success)' : 'var(--text-muted)'}; font-weight: 600; text-transform: uppercase; margin-top: 2.5px; letter-spacing: 0.5px;">${escapeHtml(entry.day)}</div>
        `;
        listDiv.appendChild(card);
      });

      if (hasConflict) {
        cellContainer.classList.add("has-conflict");
      }

      cellContainer.appendChild(listDiv);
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

    teachersTimetableBody.appendChild(tr);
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

  // Helper to scroll to cell
  const scrollToConflictCell = (c) => {
    if (currentDayFilter !== "All" && currentDayFilter !== c.day) {
      currentDayFilter = "All";
      selectDayFilter.value = "All";
      renderApp();
    }

    const safeTeacherId = c.teacher.replace(/[^a-zA-Z0-9]/g, "");
    const targetId = `cell-${safeTeacherId}-${c.period}`;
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
        </div>
        <div>Double Booking on <strong>${c.day}</strong>, Period <strong>${c.period}</strong></div>
        <div style="margin-top: 4px; font-weight: 500; color: #991b1b;">Classes: ${escapeHtml(classStrings)}</div>
      `;

      // Click to scroll
      item.style.cursor = "pointer";
      item.addEventListener("click", () => {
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

  // Print Board
  btnPrint.addEventListener("click", () => {
    window.print();
  });

  // Export to CSV
  btnExportCsv.addEventListener("click", () => {
    const safeDay = currentDayFilter.replace(/\s+/g, "_");
    exportTableToCSV("teachers-timetable-table", `aerosched_teachers_grid_${safeDay.toLowerCase()}.csv`);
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
      renderApp();
    } else if (e.key === "aerosched_sidebar_collapsed") {
      applySidebarState();
    }
  });
}

function exportTableToCSV(tableId, filename) {
  const table = document.getElementById(tableId);
  if (!table) return;

  const clonedTable = table.cloneNode(true);
  
  // Strip out buttons, inputs, select etc.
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
          const subjName = card.querySelector(".subj-name") ? card.querySelector(".subj-name").innerText.trim() : "";
          const className = card.querySelector(".class-name") ? card.querySelector(".class-name").innerText.trim() : "";
          
          const divs = card.querySelectorAll("div");
          let dayStr = "";
          if (divs.length >= 3) {
            dayStr = divs[2].innerText.trim();
          }
          
          const prefix = dayStr ? dayStr + " " : "";
          return `${prefix}${subjName} (${className})`.trim();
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

      // Escape quotes by doubling them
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
  console.log("Running teachers.js grouping logic unit tests...");
  
  const testRawEntries = [
    // Combined classes on Monday
    { day: "Monday", classId: "12-PCM", subject: "Physical Education" },
    { day: "Monday", classId: "12-PCB", subject: "Physical Education" },
    { day: "Monday", classId: "12-Commerce", subject: "Physical Education" },
    { day: "Monday", classId: "12-Arts", subject: "Physical Education" },
    // Combined classes on Wednesday
    { day: "Wednesday", classId: "12-PCM", subject: "Physical Education" },
    { day: "Wednesday", classId: "12-PCB", subject: "Physical Education" },
    { day: "Wednesday", classId: "12-Commerce", subject: "Physical Education" },
    { day: "Wednesday", classId: "12-Arts", subject: "Physical Education" },
    // Conflict on Monday
    { day: "Monday", classId: "11-PCM", subject: "Computer Science" },
    { day: "Monday", classId: "12-PCM", subject: "Computer Science" }
  ];

  const getGradePrefix = (classId) => {
    const match = classId.match(/^(\d+)/);
    return match ? match[1] : classId;
  };

  // Group by day, gradePrefix, and subject
  const dailyGroups = {};
  testRawEntries.forEach(entry => {
    const grade = getGradePrefix(entry.classId);
    const key = `${entry.day}|${grade}|${entry.subject}`;
    if (!dailyGroups[key]) {
      dailyGroups[key] = [];
    }
    if (!dailyGroups[key].includes(entry.classId)) {
      dailyGroups[key].push(entry.classId);
    }
  });

  const dailyConsolidated = [];
  Object.keys(dailyGroups).forEach(key => {
    const [day, grade, subject] = key.split('|');
    const classes = dailyGroups[key];
    classes.sort();
    const classLabel = classes.join(", ");
    dailyConsolidated.push({ day, subject, classLabel });
  });

  // Test Stage 1: Daily Consolidation
  const expectedDaily = [
    { day: "Monday", subject: "Physical Education", classLabel: "12-Arts, 12-Commerce, 12-PCB, 12-PCM" },
    { day: "Wednesday", subject: "Physical Education", classLabel: "12-Arts, 12-Commerce, 12-PCB, 12-PCM" },
    { day: "Monday", subject: "Computer Science", classLabel: "11-PCM" },
    { day: "Monday", subject: "Computer Science", classLabel: "12-PCM" }
  ];

  if (dailyConsolidated.length !== expectedDaily.length) {
    console.error("FAIL: dailyConsolidated length mismatch", dailyConsolidated.length, "expected", expectedDaily.length);
    return;
  }

  // Cross-day grouping
  const crossDayGroups = {};
  dailyConsolidated.forEach(entry => {
    const key = `${entry.classLabel}|${entry.subject}`;
    if (!crossDayGroups[key]) {
      crossDayGroups[key] = [];
    }
    if (!crossDayGroups[key].includes(entry.day)) {
      crossDayGroups[key].push(entry.day);
    }
  });

  const cellEntries = [];
  Object.keys(crossDayGroups).forEach(key => {
    const [classId, subject] = key.split('|');
    const occurrenceDays = crossDayGroups[key];
    occurrenceDays.sort((a, b) => DAYS.indexOf(a) - DAYS.indexOf(b));

    const hasAllDays = DAYS.every(d => occurrenceDays.includes(d));
    let dayLabel = "";
    let isDaily = false;
    if (hasAllDays) {
      dayLabel = "Daily";
      isDaily = true;
    } else {
      dayLabel = occurrenceDays.map(d => d.substring(0, 3)).join(", ");
    }

    cellEntries.push({
      day: dayLabel,
      isDaily: isDaily,
      daysList: occurrenceDays,
      classId,
      subject
    });
  });

  // Sort cellEntries
  const dayOrder = { "Monday": 1, "Tuesday": 2, "Wednesday": 3, "Thursday": 4, "Friday": 5, "Saturday": 6, "Daily": 7 };
  cellEntries.sort((a, b) => {
    if (a.isDaily && !b.isDaily) return 1;
    if (!a.isDaily && b.isDaily) return -1;
    const orderA = dayOrder[a.daysList[0]] || 7;
    const orderB = dayOrder[b.daysList[0]] || 7;
    return orderA - orderB;
  });

  console.log("Resulting cell entries:", cellEntries);

  // Assertions
  const peEntry = cellEntries.find(e => e.subject === "Physical Education");
  if (!peEntry) {
    console.error("FAIL: Physical Education entry not found");
    return;
  }
  if (peEntry.classId !== "12-Arts, 12-Commerce, 12-PCB, 12-PCM") {
    console.error("FAIL: PE classId mismatch", peEntry.classId);
    return;
  }
  if (peEntry.day !== "Mon, Wed") {
    console.error("FAIL: PE day label mismatch", peEntry.day);
    return;
  }

  const csEntries = cellEntries.filter(e => e.subject === "Computer Science");
  if (csEntries.length !== 2) {
    console.error("FAIL: Computer Science should have 2 entries (conflict)", csEntries.length);
    return;
  }
  
  console.log("UNIT TESTS PASSED SUCCESSFULLY!");
}

// Run tests if ?test=true is in URL
if (window.location.search.includes("test=true")) {
  runUnitTests();
}

document.addEventListener("DOMContentLoaded", init);
