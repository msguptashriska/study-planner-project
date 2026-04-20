let isLogin=true;

function toggleAuth(){
  isLogin=!isLogin;
  authTitle.innerText=isLogin?"Login":"Sign Up";
  toggleText.innerText=isLogin?"Don't have account? Sign Up":"Already have account? Login";
}

function handleAuth(){
  let u=username.value;
  let p=password.value;
  let users=JSON.parse(localStorage.getItem("users"))||{};
  if(isLogin){
    if(users[u]===p){
      localStorage.setItem("loggedInUser",u);
      showApp();
    } else alert("Invalid");
  } else {
    users[u]=p;
    localStorage.setItem("users",JSON.stringify(users));
    alert("Signup done");
    toggleAuth();
  }
}

function showApp(){
  authContainer.style.display="none";
  appContainer.style.display="block";
}

function logout(){
  localStorage.removeItem("loggedInUser");
  location.reload();
}

let currentUser=localStorage.getItem("loggedInUser");
let tasks=JSON.parse(localStorage.getItem(currentUser+"_tasks"))||[];

function save(){
  localStorage.setItem(currentUser+"_tasks",JSON.stringify(tasks));
}

function addTask(){
  tasks.push({
    subject:subject.value,
    task:task.value,
    date:date.value,
    priority:priority.value,
    completed:false
  });
  save(); displayTasks();
}

function displayTasks(){
  let list=taskList;
  list.innerHTML="";
  tasks.forEach((t,i)=>{
    let li=document.createElement("li");
    li.className=`fade-in ${t.priority.toLowerCase()} ${t.completed?"completed":""}`;
    li.draggable=true;
    li.ondragstart=e=>e.dataTransfer.setData("i",i);
    li.innerHTML=`
      <span onclick="toggle(${i})">${t.subject} - ${t.task} (${t.date})</span>
      <button onclick="del(${i})">❌</button>`;
    list.appendChild(li);
  });
  updateProgress();
  renderCalendar();
  renderCharts();
}

function toggle(i){tasks[i].completed=!tasks[i].completed;save();displayTasks();}
function del(i){tasks.splice(i,1);save();displayTasks();}

function updateProgress(){
  let done=tasks.filter(t=>t.completed).length;
  progressText.innerText=(tasks.length?Math.round(done/tasks.length*100):0)+"%";
}

// CALENDAR
let currentDate=new Date();
function renderCalendar(){
  calendarDays.innerHTML="";
  let y=currentDate.getFullYear(),m=currentDate.getMonth();
  monthYear.innerText=currentDate.toLocaleString("default",{month:"long",year:"numeric"});
  let days=new Date(y,m+1,0).getDate();
  for(let d=1;d<=days;d++){
    let full=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    let div=document.createElement("div");
    div.className="day";
    if(tasks.some(t=>t.date===full)) div.classList.add("has-task");
    div.innerText=d;
    div.ondragover=e=>e.preventDefault();
    div.ondrop=e=>{
      let i=e.dataTransfer.getData("i");
      tasks[i].date=full;
      save(); displayTasks();
    };
    calendarDays.appendChild(div);
  }
}
function changeMonth(x){currentDate.setMonth(currentDate.getMonth()+x);renderCalendar();}

// CHARTS
let c1,c2;
function renderCharts(){
  let done=tasks.filter(t=>t.completed).length;
  let pending=tasks.length-done;
  let high=tasks.filter(t=>t.priority=="High").length;
  let med=tasks.filter(t=>t.priority=="Medium").length;
  let low=tasks.filter(t=>t.priority=="Low").length;

  if(c1) c1.destroy(); if(c2) c2.destroy();

  c1=new Chart(taskChart,{type:"doughnut",data:{labels:["Done","Pending"],datasets:[{data:[done,pending]}]}});
  c2=new Chart(priorityChart,{type:"bar",data:{labels:["High","Medium","Low"],datasets:[{data:[high,med,low]}]}});
}

// INIT
window.onload=()=>{
  if(localStorage.getItem("loggedInUser")) showApp();
  displayTasks();
};