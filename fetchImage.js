const SEARCH = 'pc wallpaper 4k';
const ACCESS_KEY = "hHHVDs662n4UiT2Qlz5SZa3x1CCEvn8i8JG7SgJ9z1I";

async function fetchImage() {
  try {
    const response = await fetch(
      `https://api.unsplash.com/photos/random?query=${encodeURIComponent(SEARCH)}&client_id=${ACCESS_KEY}`
    );

    const data = await response.json();
    console.log("API Data:", data);

    // 1. Get the Raw URL
    // 2. Append parameters: 
    // w=2560 (High Res width), q=80 (Compression), auto=format (Modern file types like WebP)
    const optimizedUrl = `${data.urls.raw}&w=2560&q=80&fm=jpg&auto=format`;

    const imageResponse = await fetch(optimizedUrl);
    const blobImage = await imageResponse.blob();

    // Helper function remains the same
    const base64String = await blobToBase64(blobImage);
    return base64String;

  } catch (error) {
    console.error("Error in fetchImage:", error);
  }
}

// Helper function moved outside for clarity
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Wrap the call in an async block so 'await' works
let getImg = (async () => {
  console.log("Fetching image...");
  let request = await fetchImage();
  return request;
});

// getImg();


const MAX = 10;

//First installation case
async function FirstQueue() {
  const result = await chrome.storage.local.get(['wallpaperQueue']);
  let localQueue = result.wallpaperQueue || [];
  
  console.log("Initializing Queue. Current Length:", localQueue.length);

  if (localQueue.length < MAX) {
    for (let i = localQueue.length; i < MAX; i++) {
      let img = await getImg();
      
      if (img) {
        
        const freshData = await chrome.storage.local.get(['wallpaperQueue']);
        let updatedQueue = freshData.wallpaperQueue || [];
        
        updatedQueue.push(img);
        
        await chrome.storage.local.set({ wallpaperQueue: updatedQueue });
        console.log(`Saved image ${updatedQueue.length}/${MAX}`);
      } else {
        console.log("Fetch failed, stopping loop.");
        break;
      }
    }
  }
}
//Regular  case
async function regularCall() {
  const data = await chrome.storage.local.get(['wallpaperQueue']);
  let queue = data.wallpaperQueue || [];

  try{
    
    document.body.style.backgroundImage = `url(${queue[0]})`
    queue.shift();
    await chrome.storage.local.set({ wallpaperQueue: queue });
    const fresh = await chrome.storage.local.get(['wallpaperQueue']);
    let updated = fresh.wallpaperQueue || [];
    const newImg = await getImg();
    if(newImg){
      updated.push(newImg);
      await chrome.storage.local.set({ wallpaperQueue: updated });
      console.log("Length of queue is : ",updated.length)
    }
    


  }
   catch (err) {
    if(err =="ERR_INTERNET_DISCONNECTED"){
      console.log("Internet Not Avilable ");
      offLineCall();
    }
    console.error("Error in regularCall:", err);
  }
}


async function offLineCall() {
  const result = await chrome.storage.local.get(['wallpaperQueue']);
  queue = result.wallpaperQueue || [];
  console.log(queue)  //for seeing the data
  let rand = Math.floor(Math.random() * queue.length);
  document.body.style.backgroundImage = `url(${queue[rand]})`;
}




async function call() {
  const result = await chrome.storage.local.get(['wallpaperQueue']);
  queue = result.wallpaperQueue || [];
  if(navigator.onLine){
    if(queue.length>0){
      regularCall();
    }
    if(queue.length<MAX){
      FirstQueue();
    }
  }
  else{
    console.log("User offline ,starting  offLine script");
    offLineCall();
  }

    

}

function applyImageWithFade(base64) {
  // 1. Start Fade Out
  document.body.style.opacity = 0;

  // 2. Wait for the fade out to finish (half of the transition time)
  setTimeout(() => {
    document.body.style.backgroundImage = `url(${base64})`;
    
    // 3. Trigger Fade In
    document.body.style.opacity = 1;
  }, 400); 
} 



call();

