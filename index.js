const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const {Server} = require('socket.io');
const http = require('http');
const indexRouter = require('./routes/index');
const usersRouter = require('./routes/users');
const fuelCalculatorRouter = require('./routes/FuelCalculator');
const relativeRouter = require('./routes/relative');
const inputDisplayRouter = require('./routes/inputDisplay');
const inputTelemetryRouter = require('./routes/inputTelemetry');
const standingsRouter = require('./routes/standings');
const iRacingTelemetry = require('./iRacingTelemetry');
const LOCAL_IPS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1',"localhost"]);

function requireLocalClient(req, res, next) {
  // 1. Check the actual TCP socket IP of the incoming connection
  const remoteIp = req.socket?.remoteAddress || '';
  const isLocalIp = LOCAL_IPS.has(remoteIp);

  // 2. Also ensure the Host header isn't pointing to a LAN IP (blocks DNS rebinding)
  const host = req.hostname;
  const isLocalHost = host === 'localhost' || host === '127.0.0.1' || host === '::1';

  if (!isLocalIp || !isLocalHost) {
    return res.status(404).send('Page Not Found');
  }

  next();
}

const app = express();
app.disable("view cache");
const server = http.createServer(app);
const io = new Server(server);
//define paths for use in file creation
var appDataPath = process.env.APPDATA || (process.platform == 'darwin' ? process.env.HOME + '/Library/Preferences' : process.env.HOME + "/.local/share")
var logsPath = path.join(appDataPath,'/iRacingOverlays/logs');

io.on('connection',(socket)=>{
  if(process.platform==='win32'){
    let visibilityInterval = setInterval(()=>{
    if(iRacingTelemetry.isRunning()) {
      try{
        if((iRacingTelemetry.isInGarage()&&globalSettings.hideWhenInGarage)||globalHide){
          fuelCalculatorWindow.hide();
          relativeWindow.hide();
          inputTelemetryWindow.hide();
          inputDisplayWindow.hide();
          standingsWindow.hide();
          trackMapWindow.hide();
        }else{
          fuelCalculatorSettings.enabled?fuelCalculatorWindow.show():0;
          relativeSettings.enabled?relativeWindow.show():0;
          inputDisplaySettings.enabled?inputDisplayWindow.show():0;
          inputTelemetrySettings.enabled?inputTelemetryWindow.show():0;
          standingsSettings.enabled?standingsWindow.show():0;
          trackMapSettings.enabled?trackMapWindow.show():0;
        }
      }catch(e){
        var date = new Date(Date.now())
        var dateString = date.toLocaleTimeString("en-US",{
          hour12:false
        });
        dateString = dateString.replaceAll(':',"-");
        writeFile(logsPath,dateString + '.json', e.message)
      }
    }
  }, 5000)
  //update all overlays in a single function, 60 times per second
  //===FUNCTIONAL BUT INEFFICIENT===
  let updateInterval = setInterval(()=>{
      if(iRacingTelemetry.isRunning()){
        
        socket.emit("sentFuelData",iRacingTelemetry.FuelData());
        if(iRacingTelemetry.dropDownOptionsMapping() != undefined){
          socket.emit('sentFuelCalculatorHeaderData',iRacingTelemetry.dropDownOptionsMapping().get(fuelCalculatorSettings.header1),iRacingTelemetry.dropDownOptionsMapping().get(fuelCalculatorSettings.header2),iRacingTelemetry.dropDownOptionsMapping().get(fuelCalculatorSettings.header3),iRacingTelemetry.dropDownOptionsMapping().get(fuelCalculatorSettings.footer1),iRacingTelemetry.dropDownOptionsMapping().get(fuelCalculatorSettings.footer2),iRacingTelemetry.dropDownOptionsMapping().get(fuelCalculatorSettings.footer3))
        }
        
        var relativeData = iRacingTelemetry.RelativeData();
        var relativeValues = relativeData['relativeData'];
        var playerId = relativeData['playerId'];
        socket.emit('sentRelativeData', relativeValues, playerId);
        if(iRacingTelemetry.dropDownOptionsMapping() != undefined){
          socket.emit('sentRelativeHeaderData',iRacingTelemetry.dropDownOptionsMapping().get(relativeSettings.header1),iRacingTelemetry.dropDownOptionsMapping().get(relativeSettings.header2),iRacingTelemetry.dropDownOptionsMapping().get(relativeSettings.header3),iRacingTelemetry.dropDownOptionsMapping().get(relativeSettings.footer1),iRacingTelemetry.dropDownOptionsMapping().get(relativeSettings.footer2),iRacingTelemetry.dropDownOptionsMapping().get(relativeSettings.footer3))
        }
        socket.emit("sentDriverInputs",iRacingTelemetry.driverInputs());
        socket.emit('sentStandingsData',iRacingTelemetry.calculateStandings());
        socket.emit('sentTrackMapData',iRacingTelemetry.trackMapData());
      }else{
      socket.emit('sentFuelCalculatorHeaderData', fuelCalculatorSettings.header1,fuelCalculatorSettings.header2,fuelCalculatorSettings.header3,fuelCalculatorSettings.footer1,fuelCalculatorSettings.footer2,fuelCalculatorSettings.footer3,)
      socket.emit('clearOverlays');
      socket.emit('sentRelativeHeaderData',relativeSettings.header1,relativeSettings.header2,relativeSettings.header3,relativeSettings.footer1,relativeSettings.footer2,relativeSettings.footer3)
    }
  },1000/60)
}else{
  setInterval(async ()=>{
    try{
      socket.emit("sentFuelData", iRacingTelemetry.FuelData())
        if(iRacingTelemetry.dropDownOptionsMapping() != undefined){
          socket.emit('sentFuelCalculatorHeaderData',iRacingTelemetry.dropDownOptionsMapping().get(fuelCalculatorSettings.header1),iRacingTelemetry.dropDownOptionsMapping().get(fuelCalculatorSettings.header2),iRacingTelemetry.dropDownOptionsMapping().get(fuelCalculatorSettings.header3),iRacingTelemetry.dropDownOptionsMapping().get(fuelCalculatorSettings.footer1),iRacingTelemetry.dropDownOptionsMapping().get(fuelCalculatorSettings.footer2),iRacingTelemetry.dropDownOptionsMapping().get(fuelCalculatorSettings.footer3))
        }
        
        var relativeData = iRacingTelemetry.RelativeData();
        var relativeValues = relativeData['relativeData'];
        var playerId = relativeData['playerId'];
        socket.emit('sentRelativeData', relativeValues, playerId);
        if(iRacingTelemetry.dropDownOptionsMapping() != undefined){
          socket.emit('sentRelativeHeaderData',iRacingTelemetry.dropDownOptionsMapping().get(relativeSettings.header1),iRacingTelemetry.dropDownOptionsMapping().get(relativeSettings.header2),iRacingTelemetry.dropDownOptionsMapping().get(relativeSettings.header3),iRacingTelemetry.dropDownOptionsMapping().get(relativeSettings.footer1),iRacingTelemetry.dropDownOptionsMapping().get(relativeSettings.footer2),iRacingTelemetry.dropDownOptionsMapping().get(relativeSettings.footer3))
        }
        socket.emit("sentDriverInputs",iRacingTelemetry.driverInputs());
        socket.emit('sentStandingsData',iRacingTelemetry.calculateStandings());
    }catch(e){
      
    }
  },1000/60)
}
});
    
  
io.on('disconnect',(socket)=>{
  clearInterval(updateInterval);
  clearInterval(visibilityInterval);
});

server.listen(27227).on('error', errorHandler);
function errorHandler(err){
  if(err.code == 'EADDRINUSE'){
    console.log(err);
    //globalSettings.port = parseInt(globalSettings.port) + 1;
    //server.close();
    //server.listen(globalSettings.port);
  }else{
    console.log(err);
  }
}
// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/kljejgsrbkijgbjhkjdflhgblkjadhfkglhdfkgfhlzfkhgdlzg', indexRouter);
app.use('/users', usersRouter);
app.use('/FuelCalculator', fuelCalculatorRouter);
app.use('/relative', relativeRouter)
app.use('/inputDisplay',inputDisplayRouter);
app.use('/inputTelemetry',inputTelemetryRouter);
app.use('/standings',standingsRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});
process.on('close',()=>{
  console.log('SIGTERM recieved.')
})
module.exports = app;
