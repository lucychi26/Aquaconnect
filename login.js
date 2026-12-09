const form= document.querySelector(".info-cols");
const mail= document.querySelector(".email-text");
const password= document.querySelector(".password-text");
const emailError= document.querySelector(".email-error");
const passError= document.querySelector(".pass-error");
const overallError = document.querySelector(".overall-error");
const log= document.querySelector(".login");

function isValid(value){
   const cleaned = value.trim().toLowerCase();
   return cleaned.endsWith("@gmail.com") && cleaned.length > "@gmail.com".length;
}
mail.addEventListener("keydown", (e) => {
    const mailVal= mail.value.trim();
    const passVal= password.value.trim();
    console.log( mailVal, passVal);
if(e.key=== "Enter"){
   e.preventDefault();

   if(!isValid(mailVal)){
      emailError.textContent="Email must end with @gmail.com";
   }
   else{
      emailError.textContent="";
      password.focus();
   }
}
});
// mail.addEventListener("input" , () => {
//     const mailVal= mail.value.trim();
//     console.log( mailVal);
//     if(mailVal===""){
//       emailError.textContent = "";
//     }
//     else if(!isValid(mailVal)){
//        emailError.textContent="Email must end with @gmail.com";
//     }
//     else{
//       emailError.textContent = "";
//     }
// });
// password.addEventListener("input" , () => {
//     const passVal= password.value.trim();
//     console.log(passVal);
//     if(passVal===""){
//       passError.textContent = "";
//     }
//     else if(passVal.length < 8 ){
//        passError.textContent="Password must be at least 8 characters";
//     }
//     else{
//       passError.textContent = "";
//     }
// });
form.addEventListener("submit", (e) => {
   const mailVal= mail.value.trim();
    const passVal= password.value.trim();
   const passValid= passVal.length >= 8;
    console.log( mailVal, passVal);
    if (mailVal ==="" || passVal ==="") {
     e.preventDefault();
   overallError.textContent= "Please fill in both fields";
 }
 else{
    if(!isValid(mailVal)){
        e.preventDefault();
      emailError.textContent="Email must end with @gmail.com";
       overallError.textContent = ""
   }
   else{
      emailError.textContent="";
      overallError.textContent = ""
   }
   if(!passValid){
        e.preventDefault();
      passError.textContent= "Password must be at least 8 characters";
       overallError.textContent = ""
   }
   else{
       passError.textContent="";
       overallError.textContent = ""
   }
   if(isValid(mailVal) && passValid){
      e.preventDefault();
      emailError.textContent="";
      passError.textContent=""; 
      overallError.textContent = "Required fields successfully filled in, Welcome!";
      window.location.href = "suppliers.html";
   }
 }
});

