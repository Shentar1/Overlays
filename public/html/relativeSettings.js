let openRelativeOverlayButton;
let lockRelativeOverlayButton;
let headerFooterSelects;
let port;
let zoomSlider;
let carsAheadField;
let carsBehindField;
let showiRatingSlider;
let showTyresSlider;
let showBrandingSlider;
let windowName = "Relative"
document.onreadystatechange = ()=>{
    if(document.readyState == "complete"){  
        var selectOptions = document.getElementsByTagName('select');
        dropDownOptions.forEach(e => {
            for(var i = 0; i<selectOptions.length; i++){
                var option = document.createElement('option');
                option.text = e;
                option.value = e;
                selectOptions[i].add(option);
            }
        });
        openRelativeOverlayButton = document.getElementById("toggleRelativeOverlay");
        lockRelativeOverlayButton = document.getElementById("lockRelativeOverlay");
        carsAheadField = document.getElementById("carsAhead");
        carsBehindField = document.getElementById("carsBehind");;
        headerFooterSelects = document.getElementsByTagName("select");
        zoomSlider = document.getElementById("zoomRange");
        showBrandingSlider = document.getElementById('showBranding');
        showTyresSlider = document.getElementById('showTyres')
        showiRatingSlider = document.getElementById("show_iRating");
        linkDiv = document.getElementById("link");
        linkDiv.textContent = window.location.origin + "/Relative";
        window.addEventListener("message", (message)=>{
            if(message.origin.includes("http://localhost:")){
                switch(message.data.type){
                    case "UPDATE_SETTINGS":
                        let settings = message.data.settings;
                        port = message.data.port
                        if(settings.enabled){
                            openRelativeOverlayButton.style.backgroundColor='#00B7FF';
                        }else{
                            openRelativeOverlayButton.style.backgroundColor='#111'
                        }
                        if(settings.locked){
                            lockRelativeOverlayButton.style.backgroundColor='#00B7FF';
                        }else{
                            lockRelativeOverlayButton.style.backgroundColor="#111";
                        }
                        carsAheadField.value = settings.rowsAhead;
                        carsBehindField.value = settings.rowsBehind;
                        showBrandingSlider.checked = settings.showCarBrand;
                        showTyresSlider.checked = settings.showTyres;
                        showiRatingSlider.checked = settings.show_iRating;
                        dropDownOptions.forEach(function (value, i){
                            if(value == settings.header1){
                                headerFooterSelects[0].selectedIndex = i
                            }
                            if(value == settings.header2){
                                headerFooterSelects[1].selectedIndex = i
                            }
                            if(value == settings.header3){
                                headerFooterSelects[2].selectedIndex = i
                            }
                            if(value == settings.footer1){
                                headerFooterSelects[3].selectedIndex = i
                            }
                            if(value == settings.footer2){
                                headerFooterSelects[4].selectedIndex = i
                            }
                            if(value == settings.footer3){
                                headerFooterSelects[5].selectedIndex = i
                            }
                        })
                        zoomSlider.value = settings.zoom;
                        break;
                    }
                }
            })
        window.parent.postMessage({type:"SETTINGS_READY",name:windowName},"*")
        openRelativeOverlayButton.onclick = ()=>{
            let content = {
                type:'TOGGLE_OVERLAY',
                name:windowName,
                key:'enabled'
            }
            window.parent.postMessage(content,'http://localhost:' + port);
        }
        lockRelativeOverlayButton.onclick = ()=> {
            let content = {
                type:"LOCK_OVERLAY",
                name: windowName,
                key:"locked"
            }
            window.parent.postMessage(content, "http://localhost:"+port);
        }
        zoomSlider.oninput = ()=>{
            zoomSlider.previousElementSibling.innerHTML = 'Scale: ' + zoomSlider.value;
            var content =
            {
                type:"SETTINGS_CHANGED",
                name:windowName,
                key:"zoom",
                value:zoomSlider.value
            }
            window.parent.postMessage(content,"http://localhost:"+port);
        }
    }
}
function changeCarCount(){
    var ahead = parseInt(document.getElementById('carsAhead').value);
    var behind = parseInt(document.getElementById('carsBehind').value);
    var content =
    {
        type:"SETTINGS_CHANGED",
        name:windowName,
        key:"rowsAhead",
        value:ahead
    }
    window.parent.postMessage(content,"http://localhost:"+port)
    content =
    {
        type:"SETTINGS_CHANGED",
        name:windowName,
        key:"rowsBehind",
        value:behind
    }
    window.parent.postMessage(content,"http://localhost:"+port)
}
function sliderChanged(element){
    let key;
    switch(element.id){
        case "showBranding":
            key = "showCarBrand";
            break;
        case "showTyres":
            key="showTyres";
            break;
        case "show_iRating":
            key="show_iRating";
            break;
    }
    var content =
    {
        type:"SETTINGS_CHANGED",
        name:windowName,
        key:key,
        value:element.checked
    }
    window.parent.postMessage(content,"http://localhost:"+port)
}
function selectChanged(element){
    var content =
    {
        type:"SETTINGS_CHANGED",
        name:windowName,
        key:element.id,
        value:element.value
    }
    window.parent.postMessage(content,"http://localhost:"+port)
}