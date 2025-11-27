document.addEventListener('DOMContentLoaded', () => {

const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const totalCard = document.getElementById('totalTasks');
const completedCard = document.getElementById('completedTasks');
const pendingCard = document.getElementById('pendingTasks');
const progressCircle = document.getElementById('progress');
const progressText = document.querySelector('.progress-text');
const allFilterBtn = document.getElementById('allFilter');
const activeFilterBtn = document.getElementById('activeFilter');
const completedFilterBtn = document.getElementById('completedFilter');
const themeToggle = document.getElementById('themeToggle');
const hamburger = document.getElementById('hamburger');
const sidebar = document.querySelector('.sidebar');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// Add Task
function addTask() {
  const text = taskInput.value.trim();
  if(!text) return;
  const taskArray = text.split(/[\n,]+/).map(t => t.trim()).filter(t => t);
  taskArray.forEach(taskText => {
    tasks.push({id:Date.now()+Math.random(), text:taskText, completed:false});
  });
  saveTasks(); renderTasks(); taskInput.value='';
}

// Save tasks
function saveTasks() { localStorage.setItem('tasks', JSON.stringify(tasks)); }

// Render tasks
function renderTasks(){
  taskList.innerHTML='';
  let filtered = tasks;
  if(currentFilter==='active') filtered=tasks.filter(t=>!t.completed);
  else if(currentFilter==='completed') filtered=tasks.filter(t=>t.completed);
  filtered.forEach(task=>{
    const li=document.createElement('li');
    li.classList.toggle('completed', task.completed);
    const checkbox=document.createElement('input');
    checkbox.type='checkbox';
    checkbox.checked=task.completed;
    checkbox.addEventListener('change',()=>toggleTask(task.id));
    const span=document.createElement('span');
    span.textContent=task.text;
    span.addEventListener('dblclick',()=>editTask(task.id, span));
    const delBtn=document.createElement('button');
    delBtn.textContent='Delete';
    delBtn.classList.add('delete-btn');
    delBtn.addEventListener('click',()=>deleteTask(task.id));
    li.append(checkbox,span,delBtn);
    taskList.appendChild(li);
  });
  updateSummary();
}

// Toggle complete
function toggleTask(id){ tasks=tasks.map(t=>t.id===id?{...t, completed:!t.completed}:t); saveTasks(); renderTasks(); }
// Delete task
function deleteTask(id){ tasks=tasks.filter(t=>t.id!==id); saveTasks(); renderTasks(); }
// Edit task
function editTask(id, span){
  const task=tasks.find(t=>t.id===id);
  const input=document.createElement('input');
  input.type='text'; input.value=task.text; input.classList.add('edit-input'); span.replaceWith(input); input.focus();
  const save=()=>{task.text=input.value.trim()||task.text; saveTasks(); renderTasks();}
  input.addEventListener('blur',save);
  input.addEventListener('keypress',e=>{if(e.key==='Enter') save();});
}

// Update summary and progress
function updateSummary(){
  const total=tasks.length;
  const completed=tasks.filter(t=>t.completed).length;
  const pending=total-completed;
  totalCard.textContent=total; completedCard.textContent=completed; pendingCard.textContent=pending;
  const percent=total?Math.round((completed/total)*100):0;
  const radius=progressCircle.r.baseVal.value;
  const circumference=2*Math.PI*radius;
  const offset=circumference-(percent/100)*circumference;
  progressCircle.style.strokeDasharray=`${circumference} ${circumference}`;
  progressCircle.style.strokeDashoffset=offset;
  progressText.textContent=percent+'%';
}

// Filters
allFilterBtn.addEventListener('click',()=>{currentFilter='all'; renderTasks();});
activeFilterBtn.addEventListener('click',()=>{currentFilter='active'; renderTasks();});
completedFilterBtn.addEventListener('click',()=>{currentFilter='completed'; renderTasks();});

// Theme toggle
themeToggle.addEventListener('click',()=>{
  document.body.classList.toggle('dark');
  themeToggle.textContent=document.body.classList.contains('dark')?'☀️ Light Mode':'🌙 Dark Mode';
  localStorage.setItem('theme',document.body.classList.contains('dark')?'dark':'light');
});

// Hamburger sidebar
hamburger.addEventListener('click',()=>{sidebar.style.left=sidebar.style.left==='0px'?'-240px':'0px';});

// Event listeners
addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', e=>{if(e.key==='Enter'&&!e.shiftKey)addTask();});

// Initial load
if(localStorage.getItem('theme')==='dark'){document.body.classList.add('dark');themeToggle.textContent='☀️ Light Mode';}
renderTasks();

});
