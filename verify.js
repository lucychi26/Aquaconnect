const otpInputs = document.querySelectorAll(".ot");
const verify = document.querySelector(".login-1");
let primary= document.querySelector(".login-2");
const otpError= document.querySelector(".otp-error");
const resend = document.querySelector(".para-2");
const timer = document.querySelector(".para-1 span");
const change = document.querySelector(".new-otp");
let countdown = null;
function start (seconds=60){
clearInterval(countdown);
let rem = seconds;
resend.disabled = true;
const update= ()=> {
    const mins= String(Math.floor(rem/60)).padStart(2, "0");
    const secs= String(rem % 60).padStart(2, "0") ;
    timer.textContent= `${mins}:${secs}`;
};
update();
countdown = setInterval(() => {
    rem-=1;
    if(rem<=0){
        timer.textContent="00:00";
        change.textContent="Please fill in new otp"
        clearInterval(countdown);
        resend.disabled= false;
        return;
    }
    update();
},1000);
}
resend.addEventListener("click", ()=> {
    start(60);
});
otpInputs.forEach((input, index) => {
    input.addEventListener("keydown", (e) => {
        console.log("pressed:", e.key)
        if(e.key=== "Enter" || e.key === " "){
            e.preventDefault();
            if(index < otpInputs.length - 1){
                otpInputs[index + 1].focus();
            }
            else{
                verify.focus();
            }
        }
        if(e.key ==="Backspace" && input.value==="" && index > 0){
            e.preventDefault();
            otpInputs[index-1].focus();
        }
    });
});
const letter= (code) =>
[...code].some((ch) => (ch >= "a" && ch <= "z" ) || (ch >= "A" && ch <= "Z"));
verify.addEventListener("click", ()=> {
const code = Array.from(otpInputs).map((input) => input.value.trim()).join("");
if(code.length !== 6){
    otpError.textContent= "Please enter all 6 digits";
     change.textContent="";
}
else if(letter(code)){
    otpError.textContent= "OTP code must contain numbers";
     change.textContent="";
}
else{
    otpError.textContent="";
     change.textContent="";
     window.location.href = "location.html";
}
});
primary.addEventListener("click", (e) => {
    e.preventDefault();
    window.location.href = "signup.html";
});
// let prim= document.querySelector(".login-1");
// prim.addEventListener("click", (e) => {
//     e.preventDefault();
//     window.location.href = "location.html";
// })