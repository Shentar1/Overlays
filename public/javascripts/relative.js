const {getCurrentWindow, Window} = window.__TAURI__.window;
var rowsAhead;
var rowsBehind;
var showCarBrand;
var show_iRating;
var showTyres;
var windowName = "Relative"
document.onreadystatechange = async()=>{
    if(document.readyState == "complete"){
        const currentWindow = await getCurrentWindow();
        var table = document.getElementById('table');
        var header1 = document.getElementById('header1');
        var header2 = document.getElementById('header2');
        var header3 = document.getElementById('header3');
        var footer1 = document.getElementById('footer1');
        var footer2 = document.getElementById('footer2');
        var footer3 = document.getElementById('footer3');
        var dragTimer;
        currentWindow.onMoved((position) =>{
            clearTimeout(dragTimer);
            dragTimer = setTimeout(async()=>{
            
            let content =
            {
                name:windowName,
                key:"x",
                value:position.payload.x
            };
            currentWindow.emitTo("main", "SETTINGS_CHANGED",content);
            content = {
                name:windowName,
                key:"y",
                value:position.payload.y
            }
            currentWindow.emitTo("main", "SETTINGS_CHANGED", content);
            }, 400);
        })
        document.addEventListener("mousedown", (e)=>{
            e.preventDefault();
            if(e.button === 0){
                getCurrentWindow().startDragging();
            }
        })
        currentWindow.listen("OVERLAY_SETTINGS", async (event)=>{
            let settings = event.payload.settings;
            showCarBrand = settings.showCarBrand;
            show_iRating = settings.show_iRating;
            showTyres = settings.showTyres;
            rowsAhead = settings.rowsAhead;
            rowsBehind = settings.rowsBehind;
            zoom = settings.zoom
            if(settings.header1 != "-none-"){
                header1.style.display = 'table-cell';
                header1.innerHTML = settings.header1
            }
            if(settings.header2 != "-none-"){
                header2.style.display = 'table-cell';
                header2.innerHTML = settings.header2;
            }
            if(settings.header3 != "-none-"){
                header3.style.display = 'table-cell';
                header3.innerHTML = settings.header3
            }
            if(settings.footer1 != "-none-"){
                footer1.style.display = 'table-cell';
                footer1.innerHTML = settings.footer1;
            }
            if(settings.footer2 != "-none-"){
                footer2.style.display = 'table-cell';
                footer2.innerHTML = settings.footer2
            }
            if(settings.footer3 != "-none-"){
                footer3.style.display = 'table-cell';
                footer3.innerHTML = settings.footer3
            }
            await initializeTable(table, rowsAhead,rowsBehind)
        })
        currentWindow.emitTo("main", "OVERLAY_READY",windowName);

        socket.on('sentRelativeHeaderData',(header1,header2,header3,footer1,footer2,footer3)=>{
            var a = new Array()
            a.push([document.getElementById('header1'),header1])
            a.push([document.getElementById('header2'),header2])
            a.push([document.getElementById('header3'),header3])
            a.push([document.getElementById('footer1'),footer1])
            a.push([document.getElementById('footer2'),footer2])
            a.push([document.getElementById('footer3'),footer3])
            a.forEach(function(element){
                element[0].innerHTML = element[1];
            })
        })
        socket.on('sentRelativeData', (relativeData, playerCarId)=>{
            var playerIndex;
            for(var i=0; i<relativeData.length; i++){
                if(relativeData[i].carIdxName["id"] == playerCarId){
                    playerIndex = i;
                }
            }
            for(var i = -1*rowsAhead; i<=rowsBehind; i++){
                if(playerIndex + i >= 0 && playerIndex + i <relativeData.length && playerIndex != undefined){
                    var carData = relativeData[i+playerIndex];
                    var position = carData['carIdxPosition'];
                    var relativePosition = carData['relativePosition'];
                    var driverInfo = carData['carIdxName'];
                    var id = driverInfo['id']
                    var name = driverInfo['name'];
                    var number = driverInfo['number'];
                    var iRating = driverInfo['iRating'];
                    var lapAhead = carData['lapAhead'];
                    var lapBehind = carData['lapBehind'];
                    var carClassColor = carData['carClassColor'] + 'AA';
                    var tyreCompound = carData['tyreType'];
                    var manufacturer = carData['manufacturer'];
                    table.rows[i +(rowsAhead)].cells[3].innerHTML = relativePosition;
                    for(var j = 0; j< table.rows[i+(rowsAhead)].cells[2].children.length -1; j++){
                        table.rows[i+(rowsAhead)].cells[2].children[j].style.display = 'none';
                    }
                    if(showTyres){
                        table.rows[i+(rowsAhead)].cells[2].children[tyreCompound+1].style.display = 'inline-block';
                    }else{
                        table.rows[i+(rowsAhead)].cells[2].children[tyreCompound+1].style.display = 'none';
                    }
                    if(show_iRating){
                        table.rows[i+(rowsAhead)].cells[2].children[7].style.display = 'inline-block';
                    }else{
                        table.rows[i+(rowsAhead)].cells[2].children[7].style.display = 'none';
                    }
                    if(showCarBrand){
                        table.rows[i+(rowsAhead)].cells[2].children[0].style.display = 'inline-block';
                    }
                    table.rows[i+(rowsAhead)].cells[2].children[0].src = manufacturer;
                    table.rows[i+(rowsAhead)].cells[2].children[6].innerHTML = name;
                    table.rows[i+(rowsAhead)].cells[2].children[6].style.display = 'block';
                    table.rows[i+(rowsAhead)].cells[2].children[7].innerHTML = iRating;
                    table.rows[i +(rowsAhead)].cells[1].innerHTML = number;
                    if(carClassColor != "#ffffffAA"){
                        table.rows[i+(rowsAhead)].cells[1].style.color = 'black';
                        table.rows[i +(rowsAhead)].cells[1].style.backgroundColor = carClassColor;
                    }else{
                        table.rows[i+(rowsAhead)].cells[1].style.color = 'white';
                        table.rows[i+(rowsAhead)].cells[1].style.backgroundColor = 'transparent'
                    }
                    table.rows[i +(rowsAhead)].cells[0].innerHTML = position == 0? '':position;
                    if(lapAhead){
                        table.rows[i+(rowsAhead)].style.color = "#F22";
                    }else if(lapBehind){
                       table.rows[i+(rowsAhead)].style.color = "#55F";                        
                    }else{
                        table.rows[i+(rowsAhead)].style.color = "#FFF";
                    }
                }else{
                    table.rows[i +(rowsAhead)].cells[3].innerHTML = ' ';
                    table.rows[i +(rowsAhead)].cells[2].children[5].innerHTML = ' ';
                    for(var j =0; j<table.rows[i+(rowsAhead)].cells[2].children.length; j++){
                        table.rows[i+(rowsAhead)].cells[2].children[j].style.display = 'none';
                    }
                    table.rows[i +(rowsAhead)].cells[1].innerHTML = ' ';
                    table.rows[i +(rowsAhead)].cells[1].style.backgroundColor = 'transparent';
                    table.rows[i +(rowsAhead)].cells[0].innerHTML = ' ';
                }
            }
        });
        socket.on('clearOverlays', ()=>{
            for(var i = 0;i< table.rows.length; i++){
                for(var j = 0; j< table.rows[i].cells.length; j++){
                    if(table.rows[i].cells[j].hasChildNodes()){
                        for(var h = 0; h<table.rows[i].cells[j].children.length; h++){
                            table.rows[i].cells[j].children[h].innerHTML = ""
                        }
                    }else{
                        table.rows[i].cells[j].innerHTML = ""
                    }
                }
            }
        });
    }
}
async function initializeTable(t, ra, rb) {
    t.innerHTML = "";
    for (var i = 0; i < ra + rb + 1; i++) {
        let tr = t.insertRow();
        tr.style.height = '28px';
        let td1 = tr.insertCell();
        td1.style.textAlign = 'center';
        td1.style.width='6';
        let td2 = tr.insertCell();
        td2.style.textAlign = 'center';
        td2.style.width='11vw';
        let td3 = tr.insertCell();

        var soft = document.createElement('img');
        soft.src='images/soft.png';
        soft.style.height='20px';
        soft.style.width='20px';
        soft.style.verticalAlign = 'text-top';
        soft.style.paddingRight = '5px';
        soft.style.paddingTop = '0px';
        soft.style.display = "none";

        var medium = document.createElement('img');
        medium.src='images/medium.png';
        medium.style.height='20px';
        medium.style.width='20px';
        medium.style.verticalAlign = 'text-top';
        medium.style.paddingRight = '5px';
        medium.style.paddingTop = '0px';
        medium.style.display = "none";


        var hard = document.createElement('img');
        hard.src='images/hard.png';
        hard.style.height='20px';
        hard.style.width='20px';
        hard.style.verticalAlign = 'text-top';
        hard.style.paddingRight = '5px';
        hard.style.paddingTop = '0px';
        hard.style.display = "none";


        var inter = document.createElement('img');
        inter.src='images/inter.png';
        inter.style.height='20px';
        inter.style.width='20px';
        inter.style.verticalAlign = 'text-top';
        inter.style.paddingRight = '5px';
        inter.style.paddingTop = '0px';
        inter.style.display = "none";


        var wet = document.createElement('img');
        wet.src='images/wet.png';
        wet.style.height='20px';
        wet.style.width='20px';
        wet.style.verticalAlign = 'text-top';
        wet.style.paddingRight = '5px';
        wet.style.paddingTop = '0px';
        wet.style.display = "none";
        
        var manufacturerImg = document.createElement('img');
        manufacturerImg.style.height='20px';
        manufacturerImg.style.width='20px';
        manufacturerImg.style.verticalAlign = 'text-top';
        manufacturerImg.style.paddingTop = '0px';
        manufacturerImg.style.paddingRight = '5px';
        manufacturerImg.style.display = 'none';

        var nameDiv = document.createElement('div');
        nameDiv.style.textAlign='left'
        nameDiv.style.overflow='hidden';
        nameDiv.style.textOverflow='ellipsis';
        nameDiv.style.whiteSpace='nowrap';
        nameDiv.style.paddingRight = '5px';
        nameDiv.style.paddingTop = '0px';
        nameDiv.style.width = '37vw';

        var iRatingDiv = document.createElement('div');
        iRatingDiv.style.display = 'none';
        iRatingDiv.style.width = '9vw';
        iRatingDiv.style.height = '18px';
        iRatingDiv.style.marginTop = '2px';
        iRatingDiv.style.backgroundColor = '#FFFA';
        iRatingDiv.style.borderRadius = '2px';
        iRatingDiv.style.color = 'black';
        iRatingDiv.style.textAlign = 'center'
        iRatingDiv.style.fontSize = '16px';
        
        

        td3.appendChild(manufacturerImg);
        td3.appendChild(soft);
        td3.appendChild(medium);
        td3.appendChild(hard);
        td3.appendChild(wet);
        td3.appendChild(inter); 
        td3.appendChild(nameDiv);
        td3.appendChild(iRatingDiv);

        td3.style.width = '55vw';
        td3.style.textAlign = "left"
        td3.style.overflow ='hidden';

        let td4 = tr.insertCell();
        td4.style.textAlign = 'center';
        td4.style.width='22vw';
    }
    t.rows[ra].style.backgroundColor = '#FF02';
}
