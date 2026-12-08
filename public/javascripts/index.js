const {WebviewWindow} = window.__TAURI__.webviewWindow;
const { getCurrentWindow,Window, getAllWindows,PhysicalPosition} = window.__TAURI__.window;
const {listen} = window.__TAURI__.event;
const {appConfigDir,join} = window.__TAURI__.path;
const {BaseDirectory,mkdir,exists,writeTextFile,readTextFile} = window.__TAURI_PLUGIN_FS__;
const indexNameMap = {
  0:"Relative",
  1:"FuelCalculator",
  2:"InputDisplay",
  3:"InputTelemetry",
  4:"Standings"
};

var globalSettings={
  port:27227,
  hideWhenInGarage:false,
}
var fuelCalculatorSettings ={
  x:200,
  y:200,
  locked:false,
  enabled:false,
  header1:"-none-",
  header2:"-none-",
  header3:"-none-",
  footer1:"-none-",
  footer2:"-none-",
  footer3:"-none-",
  zoom:10,
};
var relativeSettings = {
  x:200,
  y:200,
  locked:false,
  enabled:false,
  rowsAhead:3,
  rowsBehind:3,
  showCarBrand:false,
  show_iRating:false,
  showTyres:false,
  header1:"-none-",
  header2:"-none-",
  header3:"-none-",
  footer1:"-none-",
  footer2:"-none-",
  footer3:"-none-",
  zoom:10,
};
var inputDisplaySettings = {
  x:200,
  y:200,
  locked:false,
  enabled:false,
  zoom:10
}
var inputTelemetrySettings = {
  x:200,
  y:200,
  locked:false,
  enabled:false,
  zoom:10,
  time:4
}
var standingsSettings={
  x:200,
  y:200,
  locked:false,
  enabled:false,
  showCarBrand:false,
  show_iRating:false,
  showTyres:false,
  zoom:10
}
var trackMapSettings = {
  x:200,
  y:200,
  locked:false,
  enabled:false,
  zoom:10
}
const overlaySettings = {
  Relative: relativeSettings,
  FuelCalculator: fuelCalculatorSettings,
  InputDisplay: inputDisplaySettings,
  InputTelemetry: inputTelemetrySettings,
  Standings: standingsSettings,
};

//overriding boolean to let the user hide all the overlays at will
var globalHide = false;
var settingsFrame;

listen("SETTINGS_CHANGED", async (event)=>{
  let data = event.payload;
  updateSettings(data.name,data.key,data.value)
});
listen("OVERLAY_READY", async (event)=>{
  updateOverlay(event.payload);
})
getCurrentWindow().onCloseRequested(async (event)=>{
  event.preventDefault();
  let path = await join(await appConfigDir(), "config");
  try {
    let pathExists = await exists(path,{baseDir: BaseDirectory.AppData});
    if(!pathExists){
      await mkdir(path,{baseDir: BaseDirectory.AppData, recursive:true});
    }
    await writeTextFile(await join(path,"settings.json"),JSON.stringify([relativeSettings, 
      fuelCalculatorSettings, 
      inputDisplaySettings, 
      inputTelemetrySettings, 
      standingsSettings],null,4))
  } catch (error) {
    console.log();
  }
  await getCurrentWindow().destroy();
});
async function updateOverlay(name){
  var content = {
  };
  let settings = await getSettings(name, content);
  let window = await getCurrentWindow();
  window.emitTo(name, "OVERLAY_SETTINGS",settings);
}
async function loadSettings(){
  let path = await join(await appConfigDir(),"config");
  try{
    let pathExists = await exists(path,{baseDir:BaseDirectory.AppData})
    if(pathExists){
      let settings = JSON.parse(await readTextFile(await join(path,"settings.json")))
      Object.assign(relativeSettings, settings[0])
      Object.assign(fuelCalculatorSettings, settings[1])
      Object.assign(inputDisplaySettings, settings[2])
      Object.assign(inputTelemetrySettings, settings[3])
      Object.assign(standingsSettings, settings[4])
    }
    init();
  }catch(error){
    init();
  }
}
async function init(){
  let allSettings = [relativeSettings,fuelCalculatorSettings,inputDisplaySettings,inputTelemetrySettings,standingsSettings]
  for(let i = 0; i< allSettings.length; i++){
    if(allSettings[i].enabled){
      openOverlay(indexNameMap[i]);
    }
  }
}
if(document.readyState === "loading"){
  document.addEventListener("DOMContentLoaded", loadSettings)
}else{
  loadSettings()
}
document.onreadystatechange = async ()=>{
    if(document.readyState == 'complete'){
        document.getElementById('fuelCalculator').onclick = openFuelCalculatorSettings;
        document.getElementById('relative').onclick = openRelativeSettings;
        document.getElementById('HideOverlays').onclick = globalHideOverlays;
        document.getElementById('HideOverlays').className = 'overlaysShownButton';
        document.getElementById('InputDisplay').onclick = openInputDisplaySettings;
        document.getElementById('InputTelemetry').onclick = openInputTelemertySettings;
        document.getElementById('Standings').onclick = openStandingsSettings;
        document.getElementById('GlobalSettings').onclick = openGlobalSettings;
        settingsFrame = document.getElementById('settingsFrame');
        window.addEventListener('message',async (message)=>{
            if(message.origin === "http://127.0.0.1:" + globalSettings.port)
            {
              const data = message.data;
              const existingWindow = await WebviewWindow.getByLabel(data.name);
              switch(data.type){
                case "TOGGLE_OVERLAY":
                  if(existingWindow){
                      existingWindow.close();
                      updateSettings(data.name,"enabled",false)
                      var content = {
                        type:"UPDATE_SETTINGS",
                        port:globalSettings.port
                      };
                      content = await getSettings(data.name, content);
                      postMessageToFrame(content)
                  }else{
                    openOverlay(data.name);
                  }
                  break;
                case "LOCK_OVERLAY":
                  var content = {
                    type:"UPDATE_SETTINGS",
                    port:globalSettings.port
                  };
                  var oldStatus = (await getSettings(data.name,content)).settings.locked;
                  if(existingWindow){
                    existingWindow.setIgnoreCursorEvents(!oldStatus)
                  }
                    updateSettings(data.name,"locked",!oldStatus);
                  content = await getSettings(data.name,content);
                  postMessageToFrame(content)
                  break;
                case "SETTINGS_READY":
                  var content = {
                    type:"UPDATE_SETTINGS",
                    port:globalSettings.port
                  };
                  content = await getSettings(data.name, content);
                  postMessageToFrame(content)
                  break;
                case "SETTINGS_CHANGED":
                  updateSettings(data.name,data.key,data.value);
              }
            }
          
        })
    }
}

async function getSettings(name, content) {
  if (overlaySettings[name]) {
    content["settings"] = overlaySettings[name];
  }
  return content;
}
async function updateSettings(name, key, newValue) {
  if (overlaySettings[name]) {
    overlaySettings[name][key] = newValue;
  }
  updateOverlay(name);
}
async function postMessageToFrame(content){
  settingsFrame.contentWindow.postMessage(await content,"http://127.0.0.1:" + globalSettings.port);
}

async function openFuelCalculatorSettings(){
    var fuelUrl =  "http://127.0.0.1:" + globalSettings.port + "/html/fuelCalculatorSettings.html";
    settingsFrame.src = fuelUrl;
}
async function openRelativeSettings(){
    settingsFrame.src = "http://127.0.0.1:" + globalSettings.port +"/html/relativeSettings.html";
}
async function openInputDisplaySettings(){
    settingsFrame.src = "http://127.0.0.1:" + globalSettings.port +'/html/inputDisplaySettings.html';
}
async function openInputTelemertySettings(){
    settingsFrame.src = "http://127.0.0.1:" + globalSettings.port +'/html/inputTelemetrySettings.html'
}
async function openStandingsSettings(){
    settingsFrame.src = "http://127.0.0.1:" + globalSettings.port +'/html/standingsSettings.html'
}
async function openGlobalSettings(){
    settingsFrame.src = "http://127.0.0.1:" + globalSettings.port +'/html/globalSettings.html'
}
async function openOverlay(name) {
  var settings = {
    url:'http://127.0.0.1:' + globalSettings.port + "/" +name,
    transparent: true,
    decorations: false,
    focus:false,
    focusable: false,
    minimizable:false,
    maximizable: false,
    resizable:false,
    skipTaskbar:true,
    alwaysOnTop: true,}
  switch(name){
    case "Relative":
      settings = {...settings, 
        ["width"]:452, 
        ["height"]:Math.ceil(28*(relativeSettings.rowsAhead+relativeSettings.rowsBehind+2)+(2*17)),
        ["x"]:relativeSettings.x,
        ["y"]:relativeSettings.y,}
    break;
      case 'FuelCalculator':
        settings = {...settings, 
          ["width"]:Math.ceil(338*fuelCalculatorSettings.zoom/10),
          ["height"]:Math.ceil(136*fuelCalculatorSettings.zoom/10),
          ["x"]:fuelCalculatorSettings.x,
          ["y"]:fuelCalculatorSettings.y,}
        break;
      case 'InputDisplay':
        settings = {...settings,
          ["x"]:inputDisplaySettings.x,
          ["y"]:inputDisplaySettings.y,
          ["width"]:Math.ceil(125*inputDisplaySettings.zoom/10),
          ["height"]:Math.ceil(105*inputDisplaySettings.zoom/10),}
        break;
      case 'InputTelemetry':
        settings ={...settings, 
          ["width"]:Math.ceil(300*inputTelemetrySettings.zoom/10),
          ["height"]:Math.ceil(100*inputTelemetrySettings.zoom/10),
          ["x"]:inputTelemetrySettings.x,
          ["y"]:inputTelemetrySettings.y,}
        break;
      case "Standings":
        settings = {...settings,
          ["width"]:Math.ceil(601*standingsSettings.zoom/10),
          ["height"]:Math.ceil((51+(20*16))*standingsSettings.zoom/10),
          ["x"]:standingsSettings.x,
          ["y"]:standingsSettings.y,}
        break;
  }
  var win = new WebviewWindow(name,settings)
  win.once('tauri://created', async () => {
    await updateSettings(name,"enabled",true)
    var content = {
      type:"UPDATE_SETTINGS",
      port:globalSettings.port
    };
    content = await getSettings(name, content);
    postMessageToFrame(content);
    win.setIgnoreCursorEvents(content.settings.locked);
  });
  win.once('tauri://error', (e) => console.error('Window spawn blocked:', e))
}
async function globalHideOverlays(){
  let hideButton = document.getElementById("HideOverlays")
  if(!globalHide){
    let windows = await getAllWindows();
    windows.forEach(async (w) => {
      if(w.label != "main"){
      w.hide()}
    });
    globalHide = !globalHide;
    hideButton.style.backgroundColor = "#00B7FF"
  }else{
    let windows = await getAllWindows();
    windows.forEach(async w =>{
      let content = {};
      let settings = (await getSettings(w.label,content)).settings;
      if(w.label != "main"){
        w.show();
        w.setPosition(new PhysicalPosition(settings.x,settings.y))
        w.setAlwaysOnTop(true);
      }
    })
      globalHide = !globalHide
      hideButton.style.backgroundColor = "#111"
  }
}