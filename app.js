const express = require('express');
const app = express();
const path = require('path');
const db = require("./dbOperation");
const bp = require('body-parser');
const session = require('express-session');
const WebSocket = require('ws');
const mobile = require("./dbMobile");
// Serve views directory as static for EJS files
app.use(express.static(path.join(__dirname, 'views')));
app.use(bp.urlencoded({ extended: true }));
app.use(session({
    secret: 'Özel-Anahtar',
    resave: false,
    saveUninitialized: true,
}));

// Serve style directory as static for CSS files
app.use('/style', express.static(path.join(__dirname, 'style')));
app.use('/img', express.static(path.join(__dirname, 'img')));
app.use('/img', express.static(path.join(__dirname)));
app.use('/', express.static(path.join(__dirname)));
app.set('view engine', 'ejs');
app.use(express.json({ limit:1024*1024*20 }));
app.use(express.urlencoded({ limit:1024*1024*20, extended: true ,parameterLimit:50000}));
// Redirect from root to /login
app.get('/', (req, res) => {
    res.redirect('/login');
});


app.get('/login',db.getAdminLogin); 
app.post('/',db.postAdminLogin);

/*Burası home sayfasının methodları ve yönlendirmeleri*/
app.get('/home',db.getHome);
app.post('/home',db.postHomeFilter);
app.post('/homeDeleteManager',db.postDelete);
app.post('/homeManagerDetail',db.postManagerDetail);
app.post('/addManager',db.postAddManager);
app.post('/saveManager',db.postSaveManager);

/*Burası volunteers sayfasının methodları ve yönlendirmeleri*/
app.get('/volunteers',db.getVolunteers);
app.post('/volunteers',db.postVolunteersFilter);
app.post('/detailVolunteer',db.postDetailVolunteer);
app.post('/volunteerBlacklist',db.postVolunteerBlacklist);
app.post('/listBlacklistedVolunteers',db.postListBlacklistedVolunteers);
app.post('/makeVolunteerAnManager',db.postMakeVolunteerAnManager);


/*Burası etkinlikler sayfasının methodları ve yönlendirmeleri*/
app.get('/events',db.getEvents);
app.post('/eventsDetail',db.postEventDetail);
app.post('/eventsFilter',db.postEventsFilter);
app.post('/DeleteEvent',db.postDeleteEvent);
app.post('/listEventsAndDetails',db.postListEventsAndDetails);
app.post('/updateEvent',db.postUpdateEvent);
app.get('/addEvent',db.getAddEvent);
app.post('/addEvent',db.postAddEvent);

app.post('/addEducation',db.postAddEducation);
app.post('/eventsApplicants',db.postEventsApplicants);
app.post('/acceptEventApplicantsList',db.postAcceptEventApplicantsList);
app.post('/acceptEventApplicants',db.postAcceptEventApplicants);
app.post('/rejectEventApplicants',db.postRejectEventApplicants);
app.post('/resetApplicationStatusEvent',db.postResetApplicationStatusEvent);
app.post('/showApplicantDetail',db.postShowApplicantDetail);
app.post('/filterEventApplicants',db.postFilterEventApplicants);

app.post('/convertExcelEventApplicants',db.postconvertExcelEventApplicants);


/*Burası education sayfasının methodları ve yönlendirmeleri*/
app.get('/education',db.getEducation);
app.post('/education',db.postEducationsFilter);
app.get('/addEducation',db.getAddEducation);
app.post('/addEducation',db.postAddEducation);
app.post('/educationsDetail',db.postEducationDetail);
app.post('/updateEducation',db.postUpdateEducation);
app.post('/DeleteEducation',db.postDeleteEducation);

app.post('/educationApplicants',db.postEducationApplicants);
app.post('/acceptEducationApplicantsList',db.postAcceptEducationApplicantsList);
app.post('/acceptEducationApplicants',db.postAcceptEducationApplicants);
app.post('/rejectEducationApplicants',db.postRejectEducationApplicants);
app.post('/filterEducationApplicants',db.postFilterEducationApplicants);
app.post('/convertExcelEducationApplicants',db.postconvertExcelEducationApplicants);
app.post('/resetApplicationStatusEducation',db.postResetApplicationStatusEducation);

/*---------------------------------*/
app.post('/filterAcceptedEducationApplicants',db.postFilterAcceptedEducationApplicants);
app.post('/filterAcceptedEventApplicants',db.postFilterAcceptedEventApplicants);




app.get('/myaccount',db.getMyAccount)
app.post('/myAccountUpdate',db.postMyAccountUpdate)
app.post('/logOut',db.postlogOut);


/*---------------------MOBİL APİ APPLİCATION---------------------------*/

app.get('/mobileEvents',mobile.getMobileEvents);
app.get('/mobilePastEvents',mobile.getMobilePastEvents)
app.post('/mobileSignUp',mobile.postMobileSignUp);
app.post('/mobileVerification',mobile.postmobileVerification);    

app.post('/mobileSignIn',mobile.postMobileSignIn);
app.post('/mobileMyAccount',mobile.postmobileMyAccount);
app.post('/mobileMyInformation',mobile.postmobileMyInformation);    
app.post('/mobileEventApply',mobile.postmobileEventApply);    
app.post('/mobileEventApplicants',mobile.postmobileEventApplicants); 
   
app.get('/mobileEducations',mobile.getmobileEducations);
app.post('/mobileEducationApply',mobile.postmobileEducationApply);
app.post('/mobileEducationApplicants',mobile.postmobileEducationApplicants);



app.post('/confirmEposta',mobile.postconfirmEposta);
app.post('/mobileforgetVerification',mobile.postmobileforgetVerification);
app.post('/mobileNewPassword',mobile.postmobileNewPassword);

server = app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
let etkinlikJson = [];
var flag=0;
module.exports.newEtkinlik = function(EventName,EventDescription,EventStartingDate,EventFinishDate,EventAddress,EventPhoto){
    flag=0;
    let yeniEtkinlik = {
        eventName: EventName,
        eventDescription: EventDescription,
        eventStartingDate: EventStartingDate,
        eventFinishDate: EventFinishDate,
        eventLocation: EventAddress,
        eventPhoto: EventPhoto
    };

    // Yeni etkinliği etkinlikJson dizisine ekle
    etkinlikJson.push(yeniEtkinlik);
}
const wss = new WebSocket.Server({ server });
wss.on('connection', (ws) => {
    // Connection opened
    console.log('WebSocket connection opened.');
    
    // Send a welcome message
    //ws.send(JSON.stringify(etkinlikJson[0]));
    const interval = setInterval(() => {
        if(flag==0){
            console.log('EventName:',etkinlikJson[0]);
            ws.send(JSON.stringify(etkinlikJson[0]));
            flag=1;
        }
    }, 1000);
    // Listen for messages from the client
    ws.on('message', (message) => {
      console.log(`Received message: ${message}`);
    });
    // Handle disconnect
    ws.on('close', () => {
        clearInterval(interval);
    });
  });