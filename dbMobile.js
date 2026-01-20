const mysql = require("mysql2");
const { JSDOM } = require('jsdom');
const NodeCache = require("node-cache");
const crypto = require('crypto');
const fs = require('fs');
const multer = require('multer');
const path = require('path');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const exceljs = require('exceljs');
const myCache = new NodeCache();

let connection = mysql.createConnection({
    host: "144.126.246.51",
    user: "sosis",
    password: "abcd1234",
    database: "coredump",
    port: '3306'
    
    /*host: "127.0.0.1",
    user: "softwaregtu",
    password: "Soft_2023Ware",
    database: "coredump",
    port: '3306'*/

});


const connection2 = connection.connect(function (err) {
    if (err) {
        return console.log(err);
    }
});

/* ----------------------MOBİLE APPLICATION-------------------- */
let invalidCode = 1;
let currentCode;
module.exports.getMobileEvents = async function (req, res, next) {
    connection.query("SELECT * FROM coredump.events WHERE eventStartingDate > CURRENT_DATE ORDER BY ABS(DATEDIFF(CURDATE(), eventStartingDate));", function (err, result) {
        res.json(result);
        next();
    });

}
module.exports.getMobilePastEvents = async function (req, res, next) {
    connection.query("SELECT * FROM coredump.events WHERE eventStartingDate < CURRENT_DATE ORDER BY ABS(DATEDIFF(CURDATE(), eventStartingDate));", function (err, result) {
        res.json(result);
        next();
    });

}

module.exports.postMobileSignUp = function (req, res) {
    connection.query("select * from coredump.volunteers where volunteerEposta='" + req.body.email + "';", function (err, result) {
        if (result.length > 0) {
            res.json(1);
        }
        else if (result.length == 0) {
            res.json(0);
            generatedCode(req.body.email);
        }
    });

}


module.exports.postMobileSignIn = function (req, res, next) {
    const hashedPassword = crypto.createHash('sha256').update(req.body.password).digest('hex');

    connection.query("select * from coredump.volunteers where volunteerEposta='" + req.body.email + "' and volunteerPassword='" + hashedPassword + "';", function (err, result) {

        if (result.length == 0) {
            result = null;
        }
        res.json(result);
        next();
    });

}
module.exports.postmobileMyAccount = function (req, res, next) {

    UpdateQuery = "UPDATE coredump.volunteers SET volunteerFirstName='" + req.body.name + "' , volunteerLastName='" + req.body.surname + "', "
        + "volunteerEposta='" + req.body.email + "', volunteerPhoneNo='" + req.body.phoneNo + "', volunteerName='" + req.body.userName + "', "
        + "volunteerBirthday='" + req.body.birthDay + "' , volunteerAddress='" + req.body.address + "' , volunteerGender='" + req.body.gender + "' , "
        + "volunteerPhoto='"+req.body.photo+"' "
        + " where idvolunteer=" + req.body.id + " ; ";
       
    connection.query(UpdateQuery);

    res.json(null);
    next();
}
module.exports.postmobileMyInformation = function (req, res, next) {
    connection.query("select * from coredump.volunteers where idvolunteer=" + req.body.id + " ;", function (err, result) {
        res.json(result);
        next();
    });
}
module.exports.postmobileVerification = function (req, res) {
    const hashedPassword = crypto.createHash('sha256').update(req.body.password).digest('hex');

    if (invalidCode == 1) {
        if (req.body.code.toString() == currentCode.toString()) {
            connection.query("INSERT INTO `coredump`.`volunteers` (`volunteerName`, `volunteerEposta`, `volunteerPassword`) VALUES ('" + req.body.name + "','" + req.body.email + "','" + hashedPassword + "');");
            res.json(1);
        } else {
            res.json(0);
        }

    } else {
        res.json(0);
    }
}
module.exports.postmobileforgetVerification = function (req,res,next){
    if(invalidCode==1){
        if (req.body.code.toString() == currentCode.toString()) {
            res.json(1);
        }else{
            res.json(0);
        }
    }
}
module.exports.postmobileNewPassword = function (req,res,next){
    const hashedPassword = crypto.createHash('sha256').update(req.body.password).digest('hex');

    //  update coredump.eventsApplicants SET applicantsStatus=1 where idvolunteer
    Query="update coredump.volunteers SET volunteerPassword='"+hashedPassword+"' where volunteerEposta='"+req.body.eposta+"' ;";
    connection.query(Query);
    res.json(1);
}
module.exports.postmobileEventApply = function (req, res, next) {
    connection.query("SELECT * FROM coredump.eventsApplicants where idevent='" + req.body.idevent + "' and idvolunteer='" + req.body.idvolunteer + "';",function (err, result) {
       if(result.length==0){
          connection.query("INSERT INTO `coredump`.`eventsApplicants` (`idevent`, `idvolunteer`, `applicantsStatus`) VALUES ('" + req.body.idevent + "','" + req.body.idvolunteer + "','0');");
          res.json(0);
        }else{
          res.json(1);
       }

    });

    
}
module.exports.postmobileEventApplicants = function (req, res, next) {

    Query = "SELECT ea.applicantsStatus,e.idevent,e.eventName,e.eventDescription,e.eventStatus,e.eventStartingDate," +
        " e.eventFinishDate,e.eventLocation,e.eventPhoto " +
        " FROM coredump.eventsApplicants ea, coredump.volunteers v, coredump.events e " +
        " where ea.idevent=e.idevent and ea.idvolunteer=v.idvolunteer and ea.idvolunteer=" + req.body.id + " ;";
    connection.query(Query, function (err, result) {
        res.json(result);
        next();
    });
}

module.exports.postmobileEducationApplicants = function (req, res,next) {

    Query = "select ea.applicantsStatus, e.ideducation, e.educationName,educationStatus,e.educationStartingDate,"
    +" e.educationFinishDate,e.educationTeacher,e.educationDescription,e.educationPhoto,e.educationLocation"
    +" from coredump.educationsApplicants ea, coredump.educations e, coredump.volunteers v"
    +" where ea.ideducation=e.ideducation and ea.idvolunteer=v.idvolunteer and v.idvolunteer="+req.body.id+";";

    connection.query(Query,function (err,result){
        res.json(result);
        next();
    });
}
module.exports.getmobileEducations = function(req,res,next){
    Query = "select * from coredump.educations ;";
    connection.query(Query,function (err,result){
        res.json(result);
        next();
    });
}
module.exports.postmobileEducationApply = function (req,res,next){
    Query="SELECT * FROM coredump.educationsApplicants where ideducation='" + req.body.ideducation + "' and idvolunteer='" + req.body.idvolunteer + "';"
    connection.query(Query,function (err, result) {
       if(result.length==0){
        connection.query("INSERT INTO `coredump`.`educationsApplicants` (`ideducation`, `idvolunteer`, `applicantsStatus`) VALUES ('"+req.body.ideducation+"','"+req.body.idvolunteer+"','0');");
          res.json(0);
        }else{
          res.json(1);
       }

    });
  

  
}
module.exports.postconfirmEposta = function (req,res,next){
    Query="SELECT * FROM coredump.volunteers where volunteerEposta='"+req.body.eposta+"' ;"     
    connection.query(Query,function (err, result) {
        if(result.length==0){
            res.json(0);
        }else{
            generatedCode(req.body.eposta);
            res.json(1);
        }
    });
}
/*----------------------------------------------------------------------------------------- */



function generateEmail(email) {

    var transporter = nodemailer.createTransport({
        service: 'gmail',
        port: 465,
        secure: true,
        logger: true,
        debug: true,
        secureConnection: false,
        auth: {
            user: 'dgknn.bas@gmail.com',
            pass: 'edum qeak sgkm fbnj'
        },
        tls: {
            rejectUnauthorized: true
        }

    });

    var mailOptions = {
        from: 'dgknn.bas@gmail.com',
        to: email,
        subject: 'Kayıt işlemi için doğrulama kodu ',
        text: currentCode.toString(),
    };

    transporter.sendMail(mailOptions, function (error, info) {
        if (error) {
            console.log(error);
        } else {
            console.log('Email sent: ' + info.response);
        }
    });
}


function generatedCode(email) {


    const crypto = require('crypto');

    // Geçerlilik süresi (milisaniye cinsinden)
    const validityPeriod = 1 * 60 * 1000; // 3 dakika

    // 6 haneli rastgele sayı üretme fonksiyonu
    function generateRandomCode() {
        var newcode = Math.floor(100000 + Math.random() * 900000);
        invalidCode = 1;
        console.log("KOD:" + newcode);
        return newcode;
    }

    // Kodun üretildiği tarih ve süresi
    let codeCreatedAt;


    // Yeni kod üretme fonksiyonu
    function generateNewCode() {
        codeCreatedAt = Date.now();
        currentCode = generateRandomCode();

        console.log(`Yeni kod oluşturuldu: ${currentCode}`);
    }

    // İlk kodu oluştur
    generateNewCode();
    generateEmail(email);
    console.log("Gönderilecek email:" + email);

    // Kodun geçerliliğini kontrol etme fonksiyonu
    function isCodeValid() {
        const currentTime = Date.now();
        const elapsedTime = currentTime - codeCreatedAt;
        return elapsedTime < validityPeriod;
    }

    // Kodun geçerliliğini kontrol et ve gerekirse yeni bir kod oluştur
    function checkCodeValidity() {
        if (!isCodeValid()) {

            generateNewCode();
            invalidCode = 0;
            console.log('Kod geçerliliğini yitirdi');
            return
        } else {
            console.log("Kod:" + currentCode)
            console.log('Kod hala geçerli.');
        }
    }

    // Örnek: Her 1 dakikada bir kodun geçerliliğini kontrol et
    //setInterval(checkCodeValidity, 1 * 10 * 1000);
}

function generateEmail(email) {

    var transporter = nodemailer.createTransport({
        service: 'gmail',
        port: 465,
        secure: true,
        logger: true,
        debug: true,
        secureConnection: false,
        auth: {
            user: 'dgknn.bas@gmail.com',
            pass: 'edum qeak sgkm fbnj'
        },
        tls: {
            rejectUnauthorized: true
        }

    });

    var mailOptions = {
        from: 'dgknn.bas@gmail.com',
        to: email,
        subject: 'Kayıt işlemi için doğrulama kodu ',
        text: currentCode.toString(),
    };

    transporter.sendMail(mailOptions, function (error, info) {
        if (error) {
            console.log(error);
        } else {
            console.log('Email sent: ' + info.response);
        }
    });
}


function generatedCode(email) {


    const crypto = require('crypto');

    // Geçerlilik süresi (milisaniye cinsinden)
    const validityPeriod = 1 * 60 * 1000; // 3 dakika

    // 6 haneli rastgele sayı üretme fonksiyonu
    function generateRandomCode() {
        var newcode = Math.floor(100000 + Math.random() * 900000);
        invalidCode = 1;
        console.log("KOD:" + newcode);
        return newcode;
    }

    // Kodun üretildiği tarih ve süresi
    let codeCreatedAt;


    // Yeni kod üretme fonksiyonu
    function generateNewCode() {
        codeCreatedAt = Date.now();
        currentCode = generateRandomCode();

        console.log(`Yeni kod oluşturuldu: ${currentCode}`);
    }

    // İlk kodu oluştur
    generateNewCode();
    generateEmail(email);
    console.log("Gönderilecek email:" + email);

    // Kodun geçerliliğini kontrol etme fonksiyonu
    function isCodeValid() {
        const currentTime = Date.now();
        const elapsedTime = currentTime - codeCreatedAt;
        return elapsedTime < validityPeriod;
    }

    // Kodun geçerliliğini kontrol et ve gerekirse yeni bir kod oluştur
    function checkCodeValidity() {
        if (!isCodeValid()) {
          
            generateNewCode();
            invalidCode = 0;
            console.log('Kod geçerliliğini yitirdi');
            return
        } else {
            console.log("Kod:" + currentCode)
            console.log('Kod hala geçerli.');
        }
    }

    // Örnek: Her 1 dakikada bir kodun geçerliliğini kontrol et
    //setInterval(checkCodeValidity, 1 * 10 * 1000);
}

/*----------------------------------------------------------------------------------------- */