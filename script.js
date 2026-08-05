/* =====================================================
   FELIX SMART FINANCE AI
   REAL APPLICATION ENGINE
===================================================== */


// ==============================
// DATABASE
// ==============================


let finance = JSON.parse(
localStorage.getItem("felixFinance")
) || {


user:"Felix Kimiri",


income:100000,


selectedDate:null,


expenses:[],


wallets:{


"M-Pesa":50000,

"Cash":20000,

"Bank":100000


}



};





function saveData(){

localStorage.setItem(

"felixFinance",

JSON.stringify(finance)

);

}







// ==============================
// PAGE NAVIGATION
// ==============================


function openPage(page){


document.querySelectorAll(".page")
.forEach(section=>{


section.classList.remove("active");


});



document.getElementById(page)
.classList.add("active");



if(page==="calendar")

generateCalendar();


if(page==="ai")

runAI();



if(page==="expenses")

displayExpenses();



}








// ==============================
// DARK MODE
// ==============================


function toggleDarkMode(){


document.body.classList.toggle("dark");


}







// ==============================
// DASHBOARD
// ==============================


function updateDashboard(){



let total=0;


finance.expenses.forEach(exp=>{


total+=Number(exp.amount);


});



let balance =
finance.income-total;



let health =
100-((total/finance.income)*100);



document.getElementById(
"income"
).innerHTML=

"KES "+finance.income;



document.getElementById(
"expensesTotal"
).innerHTML=

"KES "+total;



document.getElementById(
"balance"
).innerHTML=

"KES "+balance;



document.getElementById(
"health"
).innerHTML=

health.toFixed(0)+"%";



displayRecent();


}





// ==============================
// REAL CALENDAR
// ==============================


let currentDate =
new Date();





function generateCalendar(){



let grid=
document.getElementById(
"calendarGrid"
);



grid.innerHTML="";



let year =
currentDate.getFullYear();



let month =
currentDate.getMonth();





document.getElementById(
"monthTitle"
).innerHTML=

currentDate.toLocaleString(
"default",
{
month:"long",
year:"numeric"
}
);





let firstDay =
new Date(
year,
month,
1
).getDay();




let days =
new Date(
year,
month+1,
0
).getDate();





for(let i=0;i<firstDay;i++){


grid.innerHTML+=
"<div></div>";


}






for(let day=1;day<=days;day++){



let date=
`${year}-${month+1}-${day}`;




let dayExpenses =
finance.expenses.filter(
e=>e.date===date
);





grid.innerHTML+=`

<div class="calendar-day 
${dayExpenses.length?"expense-day":""}"

onclick="selectDate('${date}')">


<b>${day}</b>


<br>


${
dayExpenses.length
?
"💰 "+dayExpenses.length+" expenses"
:
""
}



</div>

`;



}



}






function previousMonth(){


currentDate.setMonth(
currentDate.getMonth()-1
);


generateCalendar();


}




function nextMonth(){


currentDate.setMonth(
currentDate.getMonth()+1
);


generateCalendar();


}








// ==============================
// SELECT DATE
// ==============================


function selectDate(date){


finance.selectedDate=date;


openExpenseForm();


}









// ==============================
// EXPENSE MODAL
// ==============================


function openExpenseForm(){


document.getElementById(
"expenseModal"
).style.display="flex";


}




function closeExpenseForm(){


document.getElementById(
"expenseModal"
).style.display="none";


}









// ==============================
// SMART CATEGORY
// ==============================


function autoCategory(text){


text=text.toLowerCase();



if(text.includes("food")||
text.includes("lunch")||
text.includes("coffee"))

return "🍔 Food";



if(text.includes("fuel")||
text.includes("bus")||
text.includes("uber"))

return "🚌 Transport";



if(text.includes("rent"))

return "🏠 Rent";



if(text.includes("internet")||
text.includes("wifi"))

return "🌐 Internet";



return "📦 Other";


}








// ==============================
// SAVE EXPENSE
// ==============================


function saveExpense(){



let category =
document.getElementById(
"expenseCategory"
).value;



let amount =
Number(
document.getElementById(
"expenseAmount"
).value
);



let wallet =
document.getElementById(
"expenseWallet"
).value;



let note =
document.getElementById(
"expenseNote"
).value;





if(!amount){

alert(
"Enter amount"
);

return;

}





if(category===""){


category=
autoCategory(note);


}




finance.expenses.push({


id:Date.now(),


date:
finance.selectedDate ||
new Date()
.toISOString()
.split("T")[0],



category,


amount,


wallet,


note



});




finance.wallets[wallet]-=amount;



saveData();



closeExpenseForm();



updateDashboard();


generateCalendar();


displayExpenses();


}








// ==============================
// EXPENSE TABLE
// ==============================


function displayExpenses(){


let table=
document.getElementById(
"expenseTable"
);



table.innerHTML="";



finance.expenses.forEach(
(exp,index)=>{


table.innerHTML+=`


<tr>


<td>${exp.date}</td>


<td>${exp.category}</td>


<td>KES ${exp.amount}</td>


<td>${exp.wallet}</td>


<td>

<button onclick="deleteExpense(${index})">

Delete

</button>

</td>


</tr>


`;


});


}





function deleteExpense(index){


let removed =
finance.expenses[index];


finance.wallets[
removed.wallet
]+=removed.amount;



finance.expenses.splice(
index,
1
);



saveData();


updateDashboard();


displayExpenses();


}








// ==============================
// RECENT TRANSACTIONS
// ==============================


function displayRecent(){


let box=
document.getElementById(
"recentTransactions"
);



box.innerHTML="";



finance.expenses
.slice(-5)
.reverse()
.forEach(e=>{


box.innerHTML+=`

<p>

${e.category}

-
KES ${e.amount}

(${e.date})

</p>

`;

});


}








// ==============================
// AI FINANCIAL ADVISER
// ==============================


function runAI(){



let total=0;


let categories={};



finance.expenses.forEach(e=>{


total+=e.amount;


categories[e.category]=

(categories[e.category]||0)

+e.amount;


});





let highest="None";

let highestAmount=0;



for(let item in categories){


if(categories[item]>highestAmount){


highest=item;

highestAmount=
categories[item];


}


}




let advice;



if(total>
finance.income*0.7){


advice=`

⚠ Felix,

Your spending has reached

${((total/finance.income)*100).toFixed(1)}%

of your income.


You should reduce spending.

`;

}

else{


advice=`

✅ Felix,

Your finances are healthy.


Your biggest expense category is:

<b>${highest}</b>


Current spending:

KES ${highestAmount}


`;

}




document.getElementById(
"aiResponse"
).innerHTML=

advice;



}








// ==============================
// CSV REPORT
// ==============================


function exportReport(){


let csv=
"Date,Category,Amount,Wallet,Note\n";



finance.expenses.forEach(e=>{


csv+=

`${e.date},${e.category},${e.amount},${e.wallet},${e.note}\n`;



});



let file=
new Blob(
[csv],
{
type:"text/csv"
}
);



let url=
URL.createObjectURL(file);



let a=
document.createElement("a");


a.href=url;


a.download=
"Felix-Finance-Report.csv";


a.click();



}







// START SYSTEM

updateDashboard();

generateCalendar();

displayExpenses();