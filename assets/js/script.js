// Import the functions you need from the SDKs you need
  import { initializeApp} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
  import { getDatabase, ref, set, push, onChildAdded, get, child, remove, onChildRemoved } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-database.js";
  import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
  import * as Popper from 'https://cdn.jsdelivr.net/npm/@popperjs/core@^2/dist/esm/index.js'
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyAuFkz4ekmarbRam2TtCNuWdyJFzHaQ3ns",
    authDomain: "chat-app-e3b3f.firebaseapp.com",
    databaseURL: "https://chat-app-e3b3f-default-rtdb.firebaseio.com",
    projectId: "chat-app-e3b3f",
    storageBucket: "chat-app-e3b3f.firebasestorage.app",
    messagingSenderId: "87362911889",
    appId: "1:87362911889:web:9498e8dad9d459daea8930"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  //Initialize Authentication
  const auth = getAuth(app);
  const db = getDatabase();
  const dbRef = ref(db);
  const chatsRef = ref(db, "chat");
  let userCurrent = null;
  // Kiểm tra trạng thái đăng nhập
  const chat = document.querySelector("[chat]");
  const buttonLogout = document.querySelector("[button-logout]");
  const buttonLogin = document.querySelector("[button-login]");
  const buttonRegister = document.querySelector("[button-register]");
  const notification = document.querySelector(".notifications");
    onAuthStateChanged(auth, (user)=>{
      if(user){
        buttonLogout.style.display = "inline-block";
        chat.style.display = "block";
        notification.style.display = "none";
        userCurrent = user;
      }
      else{
        buttonRegister.style.display = "inline-block";
        buttonLogin.style.display = "inline-block";
      }
    })
  // Hãy Kiểm tra trạng thái đăng nhập

  // Hiển thị thông báo
  const showAlert = (content=null, time=3000, type="alert--success")=>{
    const newAlert = document.createElement("div");
    newAlert.setAttribute("class", `alert ${type}`)
    newAlert.innerHTML = `
      <span class="alert__content">
        ${content}
      </span>
      <span class="alert__close">
        <i class="fa-solid fa-xmark"></i>
      </span>
    `
    const alertList = document.querySelector(".alert-list");
    if(alertList){
      alertList.appendChild(newAlert);
    }
    const alertRemove = newAlert.querySelector(".alert__close");
    if(alertRemove){
      alertRemove.addEventListener("click", ()=>{
        alertList.removeChild(newAlert);
      })
    }
    setTimeout(()=>{
      alertList.removeChild(newAlert);
    }, time)
  }
  // Hết hiển thị thông báo

  // Trang đăng ký
  const formRegister = document.querySelector("#form-register");
  if(formRegister){
    formRegister.addEventListener("submit", (event)=>{
        event.preventDefault();
        const fullName = formRegister.fullName.value;
        const email = formRegister.email.value;
        const password = formRegister.password.value;
        if(fullName && email && password){
            const auth = getAuth();
            createUserWithEmailAndPassword(auth, email, password)
              .then((userCredential) => {
                const user = userCredential.user;
                if(user){
                  set(ref(db, `users/${user.uid}`), {
                    fullName: fullName
                  }).then(()=>{
                    window.location.href = "index.html";
                  })
                }
              })
              .catch((error) => {
                const errorCode = error.code;
                const errorMessage = error.message;
                showAlert("Email đã tồn tại trong hệ thống", 3000, "alert--error");
              });
        }
    })
  }
  // Hết trang đăng ký

  // Trang đăng nhập
  const formLogin = document.querySelector("#form-login");
  if(formLogin){
    formLogin.addEventListener("submit", (event)=>{
      event.preventDefault();
      const email = formLogin.email.value;
      const password = formLogin.password.value;
      if(email && password){
        signInWithEmailAndPassword(auth, email, password)
        .then((userCredential)=>{
          const user = userCredential.user;
          if(user){
            window.location.href = "index.html";
          }
        })
        .catch((error)=>{
          const errorCode = error.code;
          const errorMessage = error.message;
          showAlert("Email hoặc mật khẩu không chính xác", 5000, "alert--error");
        })
      }
    })
  }
  // Hết trang đăng nhập

  // Trang đăng xuất
  if(buttonLogout){
      buttonLogout.addEventListener("click", ()=>{
        signOut(auth).then(()=>{
          window.location.href = "login.html"
        }).catch((error)=>{
          console.log(error);
       })
      })
  }
  // Hết trang đăng xuất


  //Tính năng chat
  const formChat = document.querySelector("[chat] .inner-form");
  if(formChat){
    // Preview Images
  const upload = new FileUploadWithPreview.FileUploadWithPreview('upload-images', {
    maxFileCount: 6,
    multiple: true
  });
  // Hết Preview Images


    formChat.addEventListener("submit", async (event)=>{
      event.preventDefault();

      const content = formChat.content.value;
      const userId = auth.currentUser.uid;
      const images = upload.cachedFileArray || [];


      if((content || images.length > 0) && userId){
        const imagesLink = [];
        if(images.length > 0){
            const url = 'https://api.cloudinary.com/v1_1/dpu2qy4do/image/upload';
            const formData = new FormData();

            for(let i = 0; i < images.length; i++){
              let file = images[i];
              formData.append('file', file);
              formData.append('upload_preset', 'docs_upload_example_us_preset');

              await fetch(url, {
                method: 'POST',
                body: formData,
              })
                .then((response)=>{
                  return response.json();
                })
                .then((data)=>{
                  imagesLink.push(data.url);
                })
            }

        }
        console.log(imagesLink);
        set(push(ref(db, "chat")), {
            content: content,
            images: imagesLink,
            userId: userId
      })
        formChat.content.value = "";
        upload.resetPreviewPanel(); //clear all selected images
      }
    })
  }
  //Hết Tính năng chat

  // Hiển thị tin nhắn mặc định
  const chatBody = document.querySelector("[chat] .inner-body");
  if(chatBody){
    onChildAdded(chatsRef, (data)=>{
      // console.log(userCurrent.uid);
      const key = data.key;
      const userId = data.val().userId;
      const content = data.val().content;
      const images = data.val().images;

      get(child(dbRef, `users/${userId}`)).then((snapshot)=>{
        if(snapshot.exists()){
          const fullName = snapshot.val().fullName;
          const newChat = document.createElement("div");
          let htmlFullName = "";
          let htmlButtonDelete = "";
          if(userId == userCurrent.uid){
            newChat.setAttribute("class", "inner-outgoing");
            htmlButtonDelete = `
              <button class="button-delete">
                <i class="fa-regular fa-trash-can"></i>
              </button>
            `
          }else{
              newChat.setAttribute("class", "inner-incoming");
              newChat.setAttribute("chat-key",key )
              htmlFullName = `
                <div class="inner-name">
                  ${fullName}
                </div>
              `
              }
              
              let htmlContent = "";
              if(content){
                htmlContent = `
                  <div class="inner-content">
                    ${content}
                  </div>
                `
              }

              let htmlImages = "";
              if(images && images.length > 0){
                htmlImages += `
                  <div class="inner-images">  
                `
                for(const image of images){
                  htmlImages += `
                  <img src= "${image}"/>
                  ` 
                }
              
                htmlImages += `</div>`
              }
              
              newChat.innerHTML = `
                ${htmlFullName}
                ${htmlContent}
                ${htmlButtonDelete}
                ${htmlImages}
              `
              
              chatBody.appendChild(newChat);

              chatBody.scrollTop = chatBody.scrollHeight;
              
              // Xóa tin nhắn
              const buttonDelete = newChat.querySelector(".button-delete");
            
              if(buttonDelete){
                buttonDelete.addEventListener("click", ()=>{
                  remove(ref(db, '/chat/' + key)).then(()=>{
                    chatBody.removeChild(newChat);
                  })
                })
    
              }

              // Zoom ảnh
              new Viewer(newChat);
            }else{
              console.log("No date available");
            }
          })
        })
  }

  // Hết Hiển thị tin nhắn mặc định

  // Lắng nghe xem tin nhắn nào bị xóa k
  onChildRemoved(chatsRef, (data)=>{
    const key = data.key;
    const chatItem = chatBody.querySelector(`[chat-key="${key}"]`);
    if(chatItem){
      chatItem.remove();
    }
  })

  // Tính năng chèn icon cho chat
  const emojiPicker = document.querySelector('emoji-picker');
  if(emojiPicker){
    const button = document.querySelector(".button-icon");
    const tooltip = document.querySelector('.tooltip')
    const buttonIcon = document.querySelector(".button-icon i");

    Popper.createPopper(button, tooltip)
    button.addEventListener("click", ()=>{
      tooltip.classList.toggle('shown');
    })
    const inputChat = document.querySelector(".chat .inner-form input[name='content']");
    emojiPicker.addEventListener('emoji-click', event =>{
      const icon = event.detail.unicode;
      inputChat.value += icon;
    });

    document.addEventListener("click", (event)=>{
      if(!emojiPicker.contains(event.target) && (event.target != button && event.target != buttonIcon)){
        tooltip.classList.remove("shown");
      }
    })
  }
  // Hết tính năng chèn icon cho chat