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
const app = require("./app");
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

module.exports.getAdminLogin = function (req, res) {
    value = myCache.del("myKey");
    res.render('login', { hata: '' });
}

module.exports.postAdminLogin = function (req, res) {

    const hashedPassword = crypto.createHash('sha256').update(req.body.adminPassword).digest('hex');
    connection.query("SELECT * FROM coredump.admin where adminName='" + req.body.adminName + "' and adminPassword='" + hashedPassword + "' ", function (err, result) {


        if (result.length === 0) {
            res.render('login', { hata: 'Yanlış kullanıcı adı veya şifre' });
        }
        else {
            //console.log(result[0].idadmin);

            success = myCache.set("myKey", result[0].idadmin, 10000);
            res.redirect('home');
        }

    });

};

module.exports.getHome = function (req, res) {
    value = myCache.get("myKey");
    if (value == undefined) {
        res.render('login', { hata: 'Lütfen ilk önce giriş yapınız!' });
    }


    connection.query("SELECT * FROM coredump.admin where adminAuthority='Y'; ", function (err, result) {
        value = myCache.get("myKey");

        res.render('home', { admins: result, panel_contents: "", ManagerDetail: "", title: "" });
    });
}

module.exports.postHomeFilter = function (req, res) {
    FilterQuery = "SELECT * FROM coredump.admin where ";
    if (req.body.adminName.length > 0) {
        if (FilterQuery.length == 35) {
            FilterQuery += " adminName LIKE '%" + req.body.adminName + "%'";
        } else {
            FilterQuery += " and adminName LIKE '%" + req.body.adminName + "%'";
        }
    }
    if (req.body.adminFirstName.length > 0) {
        if (FilterQuery.length == 35) {
            FilterQuery += " adminFirstName LIKE '%" + req.body.adminFirstName + "%'";
        } else {
            FilterQuery += " and adminFirstName LIKE '%" + req.body.adminFirstName + "%'";
        }
    }
    if (req.body.adminLastName.length > 0) {
        if (FilterQuery.length == 35) {
            FilterQuery += " adminLastName LIKE '%" + req.body.adminLastName + "%'";
        } else {
            FilterQuery += " and adminLastName LIKE '%" + req.body.adminLastName + "%'";
        }
    }
    if (req.body.adminEposta.length > 0) {
        if (FilterQuery.length == 35) {
            FilterQuery += " adminEposta LIKE '%" + req.body.adminEposta + "%'";
        } else {
            FilterQuery += " and adminEposta LIKE '%" + req.body.adminEposta + "%'";
        }
    }
    if (req.body.adminTelNo.length > 0) {
        if (FilterQuery.length == 35) {
            FilterQuery += " adminPhoneNo LIKE '%" + req.body.adminTelNo + "%'";
        } else {
            FilterQuery += " and adminPhoneNo LIKE '%" + req.body.adminTelNo + "%'";
        }
    }
    if (req.body.adminBirthday.length > 0) {
        if (FilterQuery.length == 35) {
            FilterQuery += " adminBirthday LIKE '%" + req.body.adminBirthday + "%'";
        } else {
            FilterQuery += " and adminBirthday LIKE '%" + req.body.adminBirthday + "%'";
        }
    }
    if (req.body.adminGender.length > 0) {
        if (FilterQuery.length == 35) {
            FilterQuery += " adminGender LIKE '%" + req.body.adminGender + "%'";
        }
        else {
            FilterQuery += " and adminGender LIKE '%" + req.body.adminGender + "%'";
        }
    }
    if (req.body.adminAddress.length > 0) {
        if (FilterQuery.length == 35) {
            FilterQuery += " adminAddress LIKE '%" + req.body.adminAddress + "%'";
        }
        else {
            FilterQuery += " and adminAddress LIKE '%" + req.body.adminAddress + "%'";
        }
    }
    if (FilterQuery.length == 35) {
        connection.query("SELECT * FROM coredump.admin where adminAuthority='Y'; ", function (err, result) {
            res.render('home', { admins: result, panel_contents: "", ManagerDetail: "visibility:hidden;height:0px", title: "" });
        });
    } else {
        connection.query(FilterQuery, function (err, result) {
            if (result.length == 0) {
                res.render('home', { admins: "", panel_contents: "", ManagerDetail: "visibility:hidden;height:0px", title: "" });
            }
            else {
                res.render('home', { admins: result, panel_contents: "", ManagerDetail: "visibility:hidden;height:0px", title: "" });
            }

        });
    }
}





function openPopUp(id, event) {
    event.preventDefault(); // Prevent the default form submission behavior

    document.getElementById("DeletePopUp").setAttribute('style', 'visibility:visible');
    document.getElementById("Accept").setAttribute('name', id);
}

function closePopUp(id, event) {
    event.preventDefault(); // Prevent the default form submission behavior

    document.getElementById("DeletePopUp").setAttribute('style', 'visibility:hidden');
}

function openDetail(id, event) {
    event.preventDefault(); // Prevent the default form submission behavior


    document.getElementById("panel_contents").setAttribute('style', 'visibility:hidden;height:0px');
    document.getElementById("ManagerDetail").setAttribute('style', 'visibility:visible;height:660px');
    document.getElementById("ManagerDetail").setAttribute('name', id);
    connection.query("SELECT * FROM coredump.admin where adminAuthority='Y'; ", function (err, result) {
        alert("error in openDetail func");
    });
}
module.exports.postManagerDetail = function (req, res) {

    const keys = Object.keys(req.body);

    if (keys.length > 0) {
        const id = keys[0];


        connection.query("SELECT adminPhoto FROM coredump.admin WHERE idadmin = ?;", id, function (err, result) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.length > 0 && result[0].adminPhoto) {
                const base64String = result[0].adminPhoto;
                const filePath = 'img/temp_images/' + id + '_admin.jpg';

                fs.writeFile(filePath, Buffer.from(base64String, 'base64'), (err) => {
                    if (err) {
                        console.error('Dosya kaydedilirken bir hata oluştu:', err);
                        return;
                    }
                    console.log('Resim başarıyla kaydedildi:', filePath);
                    setTimeout(() => {
                        fs.unlink(filePath, function (err) {
                            if (err) {
                                console.error('Dosya silinirken bir hata oluştu:', err);
                            } else {
                                console.log('Dosya başarıyla silindi:', filePath);
                            }
                        });
                    }, 10000); // 10 seconds delay
                });
            } else {
                console.log('Belirtilen idadmin ile kayıt bulunamadı veya adminPhoto boş.');
            }
        });


        connection.query("SELECT * FROM coredump.admin where idadmin=" + id + ";", function (err, result) {
            res.render('home', { admins: result, panel_contents: "visibility:hidden;height:0px", ManagerDetail: "visibility:visible;height:660px", title: "visibility:hidden" });
        });

    } else {
        console.error('No key found in req.body');
    }

}

module.exports.postDelete = function (req, res) {

    const keys = Object.keys(req.body);

    if (keys.length > 0) {
        const idToDelete = keys[0];
        connection.query("DELETE FROM coredump.admin where idadmin=" + idToDelete + ";");
        // Burada isteğinizi göndermek veya diğer işlemleri yapmak için dbOperation.postDelete metodunu çağırabilirsiniz.
    } else {
        console.error('No key found in req.body');
    }
    connection.query("SELECT * FROM coredump.admin where adminAuthority='Y'; ", function (err, result) {
        res.render('home', { admins: result, panel_contents: "", ManagerDetail: "", title: "" });
    });

}

module.exports.getEducation = function (req, res) {
    value = myCache.get("myKey");
    if (value == undefined) {
        res.render('login', { hata: 'Lütfen ilk önce giriş yapınız!' });
    }

    connection.query("SELECT * FROM coredump.educations; ", function (err, result) {
        res.render('education', { education: result, panel_contents: "", title: "" });
    });
}


module.exports.getVolunteers = function (req, res) {
    value = myCache.get("myKey");
    if (value == undefined) {
        res.render('login', { hata: 'Lütfen ilk önce giriş yapınız!' });
    }

    connection.query("SELECT * FROM coredump.volunteers; ", function (err, result) {
        res.render('volunteers', { volunteer: result, panel_contents: "", VolunteerDetail: "visibility:hidden;height:0px", title: "", BlacklistPopUp: "visibility:hidden;height:0px", });
    });

}

module.exports.getMyAccount = function (req, res) {
    const value = myCache.get("myKey");
    if (value === undefined) {
        return res.render('login', { hata: 'Lütfen ilk önce giriş yapınız!' });
    }

    connection.query("SELECT adminPhoto FROM coredump.admin WHERE idadmin = ?;", [value], function (err, result) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.length > 0 && result[0].adminPhoto) {
            const base64String = result[0].adminPhoto;
            const filePath = 'img/temp_images/' + value + '_admin.jpg';

            fs.writeFile(filePath, Buffer.from(base64String, 'base64'), (err) => {
                if (err) {
                    console.error('Dosya kaydedilirken bir hata oluştu:', err);
                    return;
                }
                console.log('Resim başarıyla kaydedildi:', filePath);
                setTimeout(() => {
                    fs.unlink(filePath, function (err) {
                        if (err) {
                            console.error('Dosya silinirken bir hata oluştu:', err);
                        } else {
                            console.log('Dosya başarıyla silindi:', filePath);
                        }
                    });
                }, 10000); // 10 seconds delay
            });
        } else {
            console.log('Belirtilen idadmin ile kayıt bulunamadı veya adminPhoto boş.');
        }
    });

    connection.query("SELECT * FROM coredump.admin WHERE idadmin = ?;", [value], function (err, result) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.render('myAccount', { admin: result, hata: "" });
    });
};






module.exports.postAddManager = function (req, res) {
    res.render('addManager');
}

module.exports.postSaveManager = function (req, res) {

    const hashedPassword = crypto.createHash('sha256').update(req.body.adminPassword).digest('hex');



    connection.query("INSERT INTO coredump.admin (adminName, adminFirstName, adminLastName, adminPassword, adminEposta, adminPhoneNo,adminJob,adminGender,adminBirthday,adminLanguage) VALUES ('" + req.body.adminName + "', '" + req.body.adminFirstName + "', '" + req.body.adminLastName + "', '" + hashedPassword + "', '" + req.body.adminEposta + "', '" + req.body.adminPhoneNo + "', '" + req.body.adminJob + "', '" + req.body.adminGender + "', '" + req.body.adminBirthday + "', '" + req.body.adminLanguage + "');");
    connection.query("SELECT * FROM coredump.admin; ", function (err, result) {
        res.render('home', { admins: result, panel_contents: "", ManagerDetail: "", title: "" });
    });
}

module.exports.postlogOut = function (req, res) {
    value = myCache.del("myKey");
    res.redirect('login');

}
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

module.exports.postMyAccountUpdate = function (req, res) {
    value = myCache.get("myKey");
    const hashedPassword = crypto.createHash('sha256').update(req.body.adminPassword).digest('hex');

    // Dosya yükleme işlemi
    upload.single('dosya')(req, res, function (err) {
        if (err) {
            return res.status(400).send('Dosya yüklenirken bir hata oluştu.');
        }

        const file = req.file;
        const base64String = file ? file.buffer.toString('base64') : ''; // Dosya yoksa boş bir dize kullanılır

        if (req.body.adminPassword != "" || base64String != "") {
            UpdateQuery = "UPDATE coredump.admin SET adminName='" + req.body.adminName + "', adminFirstName='" + req.body.adminFirstName + "', " +
                "adminLastName='" + req.body.adminLastName + "', adminPassword='" + hashedPassword + "', adminEposta='" + req.body.adminEposta + "', " +
                "adminPhoneNo='" + req.body.adminPhoneNo + "', adminAuthority='" + req.body.adminAuthority + "', adminGender='" + req.body.adminGender + "', " +
                "adminJob='" + req.body.adminJob + "', adminBirthday='" + req.body.adminBirthday + "', adminAddress='" + req.body.adminAddress + "', " +
                "adminLanguage='" + req.body.adminLanguage + "', adminPhoto='" + base64String + "'" +
                " WHERE idadmin=" + value + "";
        } else {
            UpdateQuery = "UPDATE coredump.admin SET adminName='" + req.body.adminName + "', adminFirstName='" + req.body.adminFirstName + "', " +
                "adminLastName='" + req.body.adminLastName + "', adminEposta='" + req.body.adminEposta + "', " +
                "adminPhoneNo='" + req.body.adminPhoneNo + "', adminAuthority='" + req.body.adminAuthority + "', adminGender='" + req.body.adminGender + "', " +
                "adminJob='" + req.body.adminJob + "', adminBirthday='" + req.body.adminBirthday + "', adminAddress='" + req.body.adminAddress + "', " +
                "adminLanguage='" + req.body.adminLanguage + "'" +
                " WHERE idadmin=" + value + "";
        }

        connection.query(UpdateQuery);
        connection.query("SELECT * FROM coredump.admin WHERE idadmin=" + value + ";", function (err, result) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.render('myAccount', { admin: result, hata: "Hesabınız Güncellendi!" });
        });
    });
}




module.exports.postDetailVolunteer = function (req, res) {
    const keys = Object.keys(req.body);

    if (keys.length > 0) {
        const id = keys[0];

        connection.query("SELECT volunteerPhoto FROM coredump.volunteers WHERE idvolunteer = ?;", id, function (err, result) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.length > 0 && result[0].volunteerPhoto) {
                const base64String = result[0].volunteerPhoto;
                const filePath = 'img/temp_images/' + id + '_volunteer.jpg';

                fs.writeFile(filePath, Buffer.from(base64String, 'base64'), (err) => {
                    if (err) {
                        console.error('Dosya kaydedilirken bir hata oluştu:', err);
                        return;
                    }
                    console.log('Resim başarıyla kaydedildi:', filePath);
                    setTimeout(() => {
                        fs.unlink(filePath, function (err) {
                            if (err) {
                                console.error('Dosya silinirken bir hata oluştu:', err);
                            } else {
                                console.log('Dosya başarıyla silindi:', filePath);
                            }
                        });
                    }, 10000); // 10 seconds delay
                });
            } else {
                console.log('Belirtilen idvolunteer ile kayıt bulunamadı veya volunteerPhoto boş.');
            }
        });


        connection.query("SELECT * FROM coredump.volunteers where idvolunteer=" + id + ";", function (err, result) {
            res.render('volunteers', { volunteer: result, panel_contents: "visibility:hidden;height:0px", VolunteerDetail: "visibility:visible;height:660px", title: "visibility:hidden" });
        });

    } else {
        console.error('No key found in req.body');
    }

}

module.exports.postVolunteersFilter = function (req, res) {
    FilterQuery = "SELECT * FROM coredump.volunteers where ";
    if (req.body.volunteerName.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " volunteerName LIKE '%" + req.body.volunteerName + "%'";
        } else {
            FilterQuery += " and volunteerName LIKE '%" + req.body.volunteerName + "%'";
        }
    }
    if (req.body.volunteerFirstName.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " volunteerFirstName LIKE '%" + req.body.volunteerFirstName + "%'";
        } else {
            FilterQuery += " and volunteerFirstName LIKE '%" + req.body.volunteerFirstName + "%'";
        }
    }
    if (req.body.volunteerLastName.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " volunteerLastName LIKE '%" + req.body.volunteerLastName + "%'";
        } else {
            FilterQuery += " and volunteerLastName LIKE '%" + req.body.volunteerLastName + "%'";
        }
    }
    if (req.body.volunteerEposta.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " volunteerEposta LIKE '%" + req.body.volunteerEposta + "%'";
        } else {
            FilterQuery += " and volunteerEposta LIKE '%" + req.body.volunteerEposta + "%'";
        }
    }
    if (req.body.volunteerTelNo.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " volunteerPhoneNo LIKE '%" + req.body.volunteerTelNo + "%'";
        } else {
            FilterQuery += " and volunteerPhoneNo LIKE '%" + req.body.volunteerTelNo + "%'";
        }
    }
    if (req.body.volunteerBirthday.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " volunteerBirthday LIKE '%" + req.body.volunteerBirthday + "%'";
        } else {
            FilterQuery += " and volunteerBirthday LIKE '%" + req.body.volunteerBirthday + "%'";
        }
    }
    if (req.body.volunteerGender.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " volunteerGender LIKE '%" + req.body.volunteerGender + "%'";
        } else {
            FilterQuery += " and volunteerGender LIKE '%" + req.body.volunteerGender + "%'";
        }
    }
    if (req.body.volunteerAddress.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " volunteerAddress LIKE '%" + req.body.volunteerAddress + "%'";
        } else {
            FilterQuery += " and volunteerAddress LIKE '%" + req.body.volunteerAddress + "%'";
        }
    }

    if (FilterQuery.length == 40) {
        connection.query("SELECT * FROM coredump.volunteers; ", function (err, result) {
            res.render('volunteers', { volunteer: result, panel_contents: "", VolunteerDetail: "visibility:hidden;height:0px", title: "" });
        });
    } else {
        connection.query(FilterQuery, function (err, result) {
            if (result.length == 0) {
                res.render('volunteers', { volunteer: "", panel_contents: "", Detail: "", title: "",VolunteerDetail:"" });
            }
            else {
                res.render('volunteers', { volunteer: result, panel_contents: "", VolunteerDetail: "visibility:hidden;height:0px", title: "" });
            }

        });
    }

}


function openPopUpVolunteerBlacklist(id, event) {
    event.preventDefault(); // Prevent the default form submission behavior

    document.getElementById("BlacklistPopUp").setAttribute('style', 'visibility:visible');
    document.getElementById("Accept").setAttribute('name', id);
}

function closePopUpVolunteerBlacklist(id, event) {
    event.preventDefault(); // Prevent the default form submission behavior

    document.getElementById("BlacklistPopUp").setAttribute('style', 'visibility:hidden');
}

module.exports.postVolunteerBlacklist = function (req, res) {

    const keys = Object.keys(req.body);

    if (keys.length > 0) {
        const idToBlacklist = keys[0];
        connection.query("UPDATE `coredump`.`volunteers` SET `volunteerBlacklist` = CASE WHEN `volunteerBlacklist` = 1 THEN 0 ELSE 1 END WHERE (`idvolunteer` = '" + idToBlacklist + "');");
        // Burada isteğinizi göndermek veya diğer işlemleri yapmak için dbOperation.postDelete metodunu çağırabilirsiniz.
    } else {
        console.error('No key found in req.body');
    }
    connection.query("SELECT * FROM coredump.volunteers; ", function (err, result) {
        res.render('volunteers', { volunteer: result, panel_contents: "", VolunteerDetail: "", title: "", BlacklistPopUp: "visibility:hidden;height:0px" });
    });

}

module.exports.postListBlacklistedVolunteers = function (req, res) {
    connection.query("SELECT * FROM coredump.volunteers where volunteerBlacklist=1; ", function (err, result) {
        res.render('volunteers', { volunteer: result, panel_contents: "", VolunteerDetail: "", title: "", BlacklistPopUp: "visibility:hidden;height:0px" });
    });
}

function openPopupMakeVolunteerAnManager(id, event) {
    event.preventDefault(); // Form gönderimini önle
    document.getElementById("makeVolunteerAnManagerPopUp").style.display = 'block'; // Div'i göster
    document.getElementById("AcceptVolunteerAsManager").setAttribute('name', id);
}

function closePopupMakeVolunteerAnManager(id, event) {
    event.preventDefault(); // Form gönderimini önle
    document.getElementById("makeVolunteerAnManagerPopUp").style.display = 'none'; // Div'i gizle
}

module.exports.postMakeVolunteerAnManager = function (req, res) {
    //find the volunteer id
    const keys = Object.keys(req.body);
    if (keys.length > 0) {
        const volunteerId = keys[0];

        // First, get the volunteer's name
        connection.query("SELECT * FROM coredump.volunteers WHERE idvolunteer=" + volunteerId + ";", function (err, volunteerResult) {
            if (err) {
                console.error('Error during volunteer query', err);
                return;
            }

            if (volunteerResult.length > 0) {
                const volunteerName = volunteerResult[0].volunteerName;
                console.log('Volunteer name:', volunteerName);
                console.log('Volunteer Credenticals:', volunteerResult[0]);

                // Check if a user with the same name is already an admin
                connection.query("SELECT * FROM coredump.admin WHERE adminName='" + volunteerName + "';", function (err, adminResult) {
                    if (err) {
                        console.error('Error during admin check query', err);
                        return;
                    }

                    // If user with the same name is already an admin, do not proceed further
                    if (adminResult.length > 0) {
                        console.log('A user with the same name is already an admin');
                        return;
                    }

                    // If user with the same name is not an admin, proceed with adding them to admin
                    // Insert the volunteer into the admin table
                    connection.query("INSERT INTO `coredump`.`admin` (`adminName`, `adminFirstName`, `adminLastName`, `adminPassword`, `adminEposta`, `adminPhoneNo`,`adminPhoto`,`adminGender`,`adminJob`,`adminBirthday`,`adminAddress`,`adminLanguage`) VALUES ('" + volunteerName + "', '" + volunteerResult[0].volunteerFirstName + "', '" + volunteerResult[0].volunteerLastName + "', '" + volunteerResult[0].volunteerPassword + "', '" + volunteerResult[0].volunteerEposta + "', '" + volunteerResult[0].volunteerPhoneNo + "', '" + volunteerResult[0].volunteerPhoto + "', '" + volunteerResult[0].volunteerGender + "', '" + volunteerResult[0].volunteerJob + "', '" + volunteerResult[0].volunteerBirthday + "', '" + volunteerResult[0].volunteerAddress + "', '" + volunteerResult[0].volunteerLanguages + "');", function (err, insertResult) {
                            if (err) {
                                console.error('Error during inserting to admin', err);
                                return;
                            }
                            console.log('Volunteer added to admin successfully');
                        });
                });
            } else {
                console.log('No volunteer found with given ID');
            }
        });
    }
    else {
        console.error('No key found in req.body');
    }

    res.redirect('volunteers');
}















module.exports.postListEventsAndDetails = function (req, res) {
    const keys = Object.keys(req.body);

    if (keys.length > 0) {
        const id = keys[0];



        connection.query("SELECT * FROM coredump.events where idevent=" + id + ";", function (err, result) {

            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.length > 0 && result[0].eventPhoto) {
                const base64String = result[0].eventPhoto;
                const filePath = 'img/temp_images/' + result[0].idevent + '_event.jpg';

                fs.writeFile(filePath, Buffer.from(base64String, 'base64'), (err) => {
                    if (err) {
                        console.error('Dosya kaydedilirken bir hata oluştu:', err);
                        return;
                    }
                    console.log('Resim başarıyla kaydedildi:', filePath);
                    setTimeout(() => {
                        fs.unlink(filePath, function (err) {
                            if (err) {
                                console.error('Dosya silinirken bir hata oluştu:', err);
                            } else {
                                console.log('Dosya başarıyla silindi:', filePath);
                            }
                        });
                    }, 10000); // 10 seconds delay
                });
            } else {
                console.log('Belirtilen idevent ile kayıt bulunamadı veya eventPhoto boş.');
            }

        });





        connection.query("SELECT * FROM coredump.events where idevent=" + id + ";", function (err, result) {
            res.render('events', { event: result, panel_contents: "visibility:hidden;height:0px", EventDetail: "visibility:visible;height:660px", title: "visibility:hidden", DeleteEventPopUp: "visibility:hidden;height:0px" });
        });

    } else {
        console.error('No key found in req.body');
    }


}




function openPopUpDeleteEvent(id) {
    event.preventDefault(); // Prevent the default form submission behavior

    document.getElementById("DeleteEventPopUp").setAttribute('style', 'visibility:visible');
    document.getElementById("Accept").setAttribute('name', id);
}

function closePopUpDeleteEvent(id, event) {
    event.preventDefault(); // Prevent the default form submission behavior

    document.getElementById("DeleteEventPopUp").setAttribute('style', 'visibility:hidden;width:0px;height:0px');
}
function openPopUpApplicants(id) {
    document.getElementById("EventList").setAttribute('style', 'visibility:hidden;height:0px');
    document.getElementById("EventDetail").setAttribute('style', 'visibility:hidden;height:0px');
}
var detailidEvent;
function openPopUpDetailEvent(id) {
    document.getElementById("EventList").setAttribute('style', 'visibility:hidden;height:0px;width:0%');
    document.getElementById("EventDetail").setAttribute('style', 'visibility:visible;height:660px;width:100%');
    document.getElementById("panel_detail").setAttribute('style', 'visibility:visible;height:660px;width:91%');
    document.getElementById("DetailEvent").setAttribute('name', id);
}
module.exports.postEventDetail = function (req, res) {
    const keys = Object.keys(req.body);


    connection.query("SELECT eventPhoto FROM coredump.events WHERE idevent = ?;", [keys], function (err, result) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.length > 0 && result[0].eventPhoto) {
            const base64String = result[0].eventPhoto;
            const filePath = 'img/temp_images/' + keys + '_event.jpg';

            fs.writeFile(filePath, Buffer.from(base64String, 'base64'), (err) => {
                if (err) {
                    console.error('Dosya kaydedilirken bir hata oluştu:', err);
                    return;
                }
                console.log('Resim başarıyla kaydedildi:', filePath);
                setTimeout(() => {
                    fs.unlink(filePath, function (err) {
                        if (err) {
                            console.error('Dosya silinirken bir hata oluştu:', err);
                        } else {
                            console.log('Dosya başarıyla silindi:', filePath);
                        }
                    });
                }, 10000); // 10 seconds delay
            });
        } else {
            console.log('Belirtilen idevent ile kayıt bulunamadı veya eventPhoto boş.', keys);
        }
    });








    connection.query("SELECT * FROM coredump.events where idevent=" + keys + "; ", function (err, result) {

        res.render('eventDetail', { event: result });

    });

}

module.exports.getEvents = function (req, res) {
    const today = new Date();
    const day = today.getDate().toString().padStart(2, '0');
    const month = (today.getMonth() + 1).toString().padStart(2, '0'); // Months are zero-based
    const year = today.getFullYear();
    
    const currentDate = `${day}.${month}.${year}`;
    
    value = myCache.get("myKey");
    if(value==undefined){
        res.render('login',{hata:'Lütfen ilk önce giriş yapınız!'});
    }
    
    connection.query("SELECT * FROM coredump.events; ", function (err, result) {
        
        /*burada tarihi ayarlama kısmı önemli bir update istiyor sonra ne yapılabilir bakalım buraya*/
        /*for (var i = 0; i < result.length; i++) {

            
            if (result[i].eventFinishDate <= currentDate) {
                connection.query("UPDATE coredump.events SET eventStatus='Bitti' where idevent='" + result[i].idevent + "';");
            } else if (result[i].eventFinishDate >= currentDate && result[i].eventStartingDate <= currentDate) {
                connection.query("UPDATE coredump.events SET eventStatus='Devam Ediyor' where idevent='" + result[i].idevent + "';");
            }
        }*/
        res.render('events', { event: result });
    });
}





module.exports.postDeleteEvent = function (req, res) {

    const keys = Object.keys(req.body);

    if (keys.length > 0) {
        const idToDelete = keys[0];
        connection.query("DELETE FROM coredump.events where idevent=" + idToDelete + ";");
        // Burada isteğinizi göndermek veya diğer işlemleri yapmak için dbOperation.postDelete metodunu çağırabilirsiniz.
    } else {
        console.error('No key found in req.body');
    }
    connection.query("SELECT * FROM coredump.events; ", function (err, result) {
        res.render('events', { event: result, panel_contents: "", EventDetail: "visibility:hidden;height:0px;", title: "", DeleteEventPopUp: "visibility:visible;height:660px" });
    });

}


module.exports.postEventsFilter = function (req, res) {
    FilterQuery = "SELECT * FROM coredump.events where ";
    if (req.body.eventName.length > 0) {
        if (FilterQuery.length == 36) {
            FilterQuery += " eventName LIKE '%" + req.body.eventName + "%'";
        } else {
            FilterQuery += " and eventName LIKE '%" + req.body.eventName + "%'";
        }
    }
    if (req.body.eventDescription.length > 0) {
        if (FilterQuery.length == 36) {
            FilterQuery += " eventDescription LIKE '%" + req.body.eventDescription + "%'";
        } else {
            FilterQuery += " and eventDescription LIKE '%" + req.body.eventDescription + "%'";
        }
    }
    if (req.body.eventStatus.length > 0) {
        if (FilterQuery.length == 36) {
            FilterQuery += " eventStatus LIKE '%" + req.body.eventStatus + "%'";
        } else {
            FilterQuery += " and eventStatus LIKE '%" + req.body.eventStatus + "%'";
        }
    }
    if (req.body.eventStartingDate.length > 0) {
        if (FilterQuery.length == 36) {
            FilterQuery += " eventStartingDate LIKE '%" + req.body.eventStartingDate + "%'";
        } else {
            FilterQuery += " and eventStartingDate LIKE '%" + req.body.eventStartingDate + "%'";
        }
    }
    if (req.body.eventFinishDate.length > 0) {
        if (FilterQuery.length == 36) {
            FilterQuery += " eventFinishDate LIKE '%" + req.body.eventFinishDate + "%'";
        } else {
            FilterQuery += " and eventFinishDate LIKE '%" + req.body.eventFinishDate + "%'";
        }
    }



    if (FilterQuery.length == 36) {
        connection.query("SELECT * FROM coredump.events; ", function (err, result) {
            res.render('events', { event: result, panel_contents: "", EventDetail: "visibility:hidden;height:0px", title: "" });
        });
    } else {
        connection.query(FilterQuery, function (err, result) {
            if (result.length == 0) {
                console.log(result.length);
                res.render('events', { event: "", panel_contents: "", Detail: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px" });
            }
            else {
                console.log(result.length);
                res.render('events', { event: result, panel_contents: "", EventDetail: "visibility:hidden;height:0px", title: "", DeleteEventPopUp: "visibility:hidden;height:0px" });
            }

        });
    }

}

module.exports.getAddEvent = function (req, res) {
    res.render('addEvent');
}

const upload_event = multer({ storage: storage }).single('picture_event');

module.exports.postAddEvent = function (req, res) {
    upload_event(req, res, function (err) {
        if (err) {
            return res.status(500).send('Dosya yükleme hatası: ' + err.message);
        }

        const file = req.file;
        base64Image = '';
        if (file) {
            // Dosyayı Base64'e dönüştür
            base64Image = file.buffer.toString('base64');
        }
        


        // Veritabanına kaydet
        connection.query("INSERT INTO `coredump`.`events` (`eventName`, `eventDescription`, `eventStatus`, `eventStartingDate`, `EventFinishDate`, `eventLocation`, `eventPhoto`) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [req.body.eventName, req.body.eventDescription, req.body.eventStatus, req.body.eventStartingDate, req.body.eventFinishDate, req.body.eventLocation, base64Image],
            function (err, result) {
                if (err) {
                    return res.status(500).send('Veritabanı hatası: ' + err.message);
                }
               
                app.newEtkinlik(req.body.eventName,req.body.eventDescription,req.body.eventStartingDate,req.body.eventFinishDate,req.body.eventLocation,base64Image);
                res.redirect('/events'); // veya başka bir yanıt
            });
    });
};

module.exports.postUpdateEvent = function (req, res) {
    upload.single('picture')(req, res, function (err) {
        if (err) {
            return res.status(400).send('Resim yüklenirken bir hata oluştu.');
        }
        const file = req.file;
        const base64Image = file ? file.buffer.toString('base64') : ''; // Resim yoksa boş bir dize kullanılır

        let UpdateQuery;
        if (base64Image != "") {
            UpdateQuery = "UPDATE coredump.events SET eventName='" + req.body.eventName + "', eventDescription='" + req.body.eventDescription + "', " +
                "eventStatus='" + req.body.eventStatus + "', eventStartingDate='" + req.body.eventStartingDate + "', eventFinishDate='" + req.body.eventFinishDate + "', " +
                "eventLocation='" + req.body.eventLocation + "', eventPhoto='" + base64Image + "' WHERE idevent=" + req.body.eventId + "";
        } else {
            UpdateQuery = "UPDATE coredump.events SET eventName='" + req.body.eventName + "', eventDescription='" + req.body.eventDescription + "', " +
                "eventStatus='" + req.body.eventStatus + "', eventStartingDate='" + req.body.eventStartingDate + "', eventFinishDate='" + req.body.eventFinishDate + "', " +
                "eventLocation='" + req.body.eventLocation + "' WHERE idevent=" + req.body.eventId + "";
        }

        connection.query(UpdateQuery, function (err, result) {
            if (err) {
                console.log(err);
                return res.status(500).json({ error: err.message });
            }
            console.log(UpdateQuery)
            res.redirect('/events'); // veya başka bir yanıt
        });
    });
};




module.exports.postEventsApplicants = function (req, res) {
    const keys = Object.keys(req.body);
    QueryStr = "select e.idevent,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
        + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.eventName"
        + " from coredump.eventsApplicants ea, coredump.events e, coredump.volunteers v"
        + " where ea.idevent=e.idevent and ea.idvolunteer=v.idvolunteer and ea.idevent=" + keys[0] + " and applicantsStatus=0;";
    connection.query(QueryStr, function (err, result) {
        if (result.length == 0) {
            res.render('eventApplicants', { volunteer: "", ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px", buttonAcceptApplicants: "",idevent:keys[0],eventname:keys[1], buttonAcceptApplicants: ""});
        } else {
            res.render('eventApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px", buttonAcceptApplicants: "" ,idevent:keys[0],eventname:keys[1], buttonAcceptApplicants: ""});
        }

    });
}






//sqlMessage: "Unknown column 'undefined' in 'where clause'",
//sql: 'update coredump.eventsApplicants SET applicantsStatus=2 where idvolunteer=54 and idevent=undefined;



module.exports.postAcceptEventApplicantsList = function (req, res) {
    const keys = Object.keys(req.body);



    QueryStr = "select e.idevent,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
        + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.eventName"
        + " from coredump.eventsApplicants ea, coredump.events e, coredump.volunteers v"
        + " where ea.idevent=e.idevent and ea.idvolunteer=v.idvolunteer and applicantsStatus=1 and e.idevent="+keys[0]+"";
       
    connection.query(QueryStr, function (err, result) {
        //res.render('acceptEventApplicants', { volunteer: result,idevent:keys[0],eventName:keys[1]});
        
        if (result == undefined) {
            res.render('acceptEventApplicants', { volunteer: "", ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px", buttonAcceptApplicants: "" ,idevent:keys[0],eventname:keys[1], buttonAcceptApplicants: ""});
        }
        else {
            res.render('acceptEventApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px" , buttonAcceptApplicants: "" ,idevent:keys[0],eventname:keys[1], buttonAcceptApplicants: ""});
        }
        if(err){
            console.log(err);
        }
    });
}

module.exports.postAcceptEventApplicants = function (req, res) {
    const keys = Object.keys(req.body);
    console.log(keys);
    const eventID=req.body.idevent;
    const eventName=req.body.eventNameInputForSave;
    QueryStr = "update coredump.eventsApplicants SET applicantsStatus=1 where idvolunteer=" + keys[0] + " and idevent=" + eventID + ";";

    connection.query(QueryStr);

    QueryStr = "select e.idevent,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
        + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.eventName"
        + " from coredump.eventsApplicants ea, coredump.events e, coredump.volunteers v"
        + " where ea.idevent=e.idevent and ea.idvolunteer=v.idvolunteer and ea.idevent=" + eventID + " and applicantsStatus=0;";
    connection.query(QueryStr, function (err, result) {
        if(err){
            console.log(err);
        }
        if (result.length == 0) {
            res.render('eventApplicants', { volunteer: "", ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px", buttonAcceptApplicants: "" ,idevent:eventID,eventname:eventName, buttonAcceptApplicants: ""});
        }
        else {
            res.render('eventApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px", buttonAcceptApplicants: "",idevent:eventID,eventname:eventName, buttonAcceptApplicants: "" });
        }
    });
}

module.exports.postconvertExcelEventApplicants = function (req, res) {
    const keys = Object.keys(req.body);
    QueryStr = "select e.idevent,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
    + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
    + "e.eventName"
    + " from coredump.eventsApplicants ea, coredump.events e, coredump.volunteers v"
    + " where ea.idevent=e.idevent and ea.idvolunteer=v.idvolunteer and applicantsStatus=1 and e.idevent="+keys[0]+"";
    connection.query(QueryStr, async function (err, result) {
        if (result == undefined) {
            return res.render('acceptEventApplicants', { volunteer: "", ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px",eventname:keys[1] , buttonAcceptApplicants: ""});
        }
        else if (err) {
          console.error('SQL hatası:', err);
          res.status(500).send('SQL hatası');
          return;
        }
    
        try {
          if(result.length!=0){
          // Veriyi Excel dosyasına çevir
          const excelBuffer = await convertExcel(result);
    
          // Excel dosyasını istemciye gönder
          res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
          res.setHeader('Content-Disposition', 'attachment; filename=output.xlsx');
          res.send(excelBuffer);
         }else{
            res.render('eventApplicants', { volunteer: "", ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px",idevent:keys[0],eventname:keys[1] , buttonAcceptApplicants: ""});
         }
        } catch (error) {
          console.error('Excel dönüştürme hatası:', error);
          res.status(500).send('Excel dönüştürme hatası');
        }
      });
      console.log(keys);
}
module.exports.postconvertExcelEducationApplicants = function (req, res) {
    const keys = Object.keys(req.body);
    QueryStr = "select e.ideducation, v.idvolunteer, v.volunteerName, v.volunteerFirstName, v.volunteerLastName,"
    + "v.volunteerEposta, v.volunteerPhoneNo, v.volunteerBirthday, v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
    + "e.educationName"
    + " from coredump.educationsApplicants ea, coredump.educations e, coredump.volunteers v"
    + " where ea.ideducation=e.ideducation and ea.idvolunteer=v.idvolunteer and ea.ideducation=" + keys[0] + " and applicantsStatus=1;";
    console.log(QueryStr);
    connection.query(QueryStr, async function (err, result) {
        if (result == undefined) {
            res.render('acceptEventApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px",eventName:keys[1] , buttonAcceptApplicants: ""});
        }
        else if (err) {
          console.error('SQL hatası:', err);
          res.status(500).send('SQL hatası');
          return;
        }
    
        try {
          // Veriyi Excel dosyasına çevir
          if(result.length!=0){
          const excelBuffer = await convertExcel(result);
    
          // Excel dosyasını istemciye gönder
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', 'attachment; filename=output.xlsx');
            res.send(excelBuffer);
            }else{
                res.render('acceptEducationApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px",ideducation:keys[0],educationName:keys[1] , buttonAcceptApplicants: ""});
            }
        } catch (error) {
          console.error('Excel dönüştürme hatası:', error);
          res.status(500).send('Excel dönüştürme hatası');
        }
      });
}      
async function convertExcel(data) {
    try {
      const workbook = new exceljs.Workbook();
      const worksheet = workbook.addWorksheet('Sheet 1');
  
      const columns = Object.keys(data[0]);
      worksheet.addRow(columns);
  
      data.forEach(row => {
        worksheet.addRow(columns.map(col => row[col]));
      });
  
      // Excel dosyasını bir buffer olarak döndür
      const buffer = await workbook.xlsx.writeBuffer();
      return buffer;
    } catch (error) {
      console.error('Excel dönüştürme hatası:', error);
      throw error;
    }
  }
module.exports.postRejectEventApplicants = function (req, res) {
    const keys = Object.keys(req.body);
    const eventID = req.body.idevent;
    const eventName = req.body.eventNameInputForSave;
    QueryStr = "update coredump.eventsApplicants SET applicantsStatus=2 where idvolunteer=" + keys[0] + " and idevent=" + eventID + ";";

    connection.query(QueryStr);
    QueryStr = "select e.idevent,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
        + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.eventName"
        + " from coredump.eventsApplicants ea, coredump.events e, coredump.volunteers v"
        + " where ea.idevent=e.idevent and ea.idvolunteer=v.idvolunteer and ea.idevent=" + eventID + " and applicantsStatus=0;";
    connection.query(QueryStr, function (err, result) {
        if(err) console.log(err);
        else if (result.length == 0) {
            res.render('eventApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px",idevent:eventID,eventname:eventName , buttonAcceptApplicants: ""});
        }
        else {
            res.render('eventApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px",idevent:eventID,eventname:eventName , buttonAcceptApplicants: ""});
        }
    });
}

module.exports.postResetApplicationStatusEvent = function (req, res) {
    const keys = Object.keys(req.body);
    const eventID = req.body.idevent;
    const eventName = req.body.eventNameInputForSave;
    console.log(keys);

    QueryStr = "update coredump.eventsApplicants SET applicantsStatus=0 where idvolunteer=" + keys[0] + " and idevent=" + keys[1] + ";";

    connection.query(QueryStr);
    QueryStr = "select e.idevent,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
        + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.eventName"
        + " from coredump.eventsApplicants ea, coredump.events e, coredump.volunteers v"
        + " where ea.idevent=e.idevent and ea.idvolunteer=v.idvolunteer and ea.idevent=" + keys[1] + " and applicantsStatus=1;";
    connection.query(QueryStr, function (err, result) {
        if (result.length == 0) {
            res.render('acceptEventApplicants', { volunteer: "", ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px",idevent:keys[1],eventname:keys[2] , buttonAcceptApplicants: ""});
        }
        else {
            res.render('acceptEventApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px",idevent:keys[1],eventname:keys[2] , buttonAcceptApplicants: ""});
        }
    });
}



module.exports.postShowApplicantDetail = function (req, res) {
    const keys = Object.keys(req.body);
    if (keys.length > 0) {
        const id = keys[0];

        connection.query("SELECT volunteerPhoto FROM coredump.volunteers WHERE idvolunteer = ?;", id, function (err, result) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (result.length > 0 && result[0].volunteerPhoto) {
                const base64String = result[0].volunteerPhoto;
                const filePath = 'img/temp_images/' + id + '_volunteer.jpg';

                fs.writeFile(filePath, Buffer.from(base64String, 'base64'), (err) => {
                    if (err) {
                        console.error('Dosya kaydedilirken bir hata oluştu:', err);
                        return;
                    }
                    console.log('Resim başarıyla kaydedildi:', filePath);
                    setTimeout(() => {
                        fs.unlink(filePath, function (err) {
                            if (err) {
                                console.error('Dosya silinirken bir hata oluştu:', err);
                            } else {
                                console.log('Dosya başarıyla silindi:', filePath);
                            }
                        });
                    }, 10000); // 10 seconds delay
                });
            } else {
                console.log('Belirtilen idvolunteer ile kayıt bulunamadı veya volunteerPhoto boş.');
            }
        });


        connection.query("SELECT * FROM coredump.volunteers where idvolunteer=" + id + ";", function (err, result) {
            console.log(result);
            console.log(id);
            res.render('eventApplicants', { volunteer: result, panel_contents: "visibility:hidden;height:0px", ApplicantDetail: "visibility:visible;height:660px", title: "visibility:hidden;height:0px", DeleteEventPopUp: "visibility:hidden;height:0px", buttonAcceptApplicants: "visibility:hidden; height:0px; display:none;" });
        });

    } else {
        console.error('No key found in req.body');
    }

}

module.exports.postFilterEventApplicants = function (req, res) {
    const keys = Object.keys(req.body);
    const eventID = req.body.idevent;
    const eventName = req.body.eventNameInputForSave;

    FilterQuery = "select e.idevent,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
        + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.eventName" + " from coredump.eventsApplicants ea, coredump.events e, coredump.volunteers v"
        + " where ea.idevent=e.idevent and ea.idvolunteer=v.idvolunteer and applicantsStatus=0 and ea.idevent=" + eventID + " and ";
        console.log("Query:"+FilterQuery);
        console.log("length:"+FilterQuery.length);
    if (req.body.volunteerName.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerName LIKE '%" + req.body.volunteerName + "%'";
        } else {
            FilterQuery += " and v.volunteerName LIKE '%" + req.body.volunteerName + "%'";
        }
    }
    if (req.body.volunteerFirstName.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerFirstName LIKE '%" + req.body.volunteerFirstName + "%'";
        } else {
            FilterQuery += " and v.volunteerFirstName LIKE '%" + req.body.volunteerFirstName + "%'";
        }
    }
    if (req.body.volunteerLastName.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerLastName LIKE '%" + req.body.volunteerLastName + "%'";
        } else {
            FilterQuery += " and v.volunteerLastName LIKE '%" + req.body.volunteerLastName + "%'";
        }
    }
    if (req.body.volunteerEposta.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerEposta LIKE '%" + req.body.volunteerEposta + "%'";
        } else {
            FilterQuery += " and v.volunteerEposta LIKE '%" + req.body.volunteerEposta + "%'";
        }
    }
    if (req.body.volunteerTelNo.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerPhoneNo LIKE '%" + req.body.volunteerTelNo + "%'";
        } else {
            FilterQuery += " and v.volunteerPhoneNo LIKE '%" + req.body.volunteerTelNo + "%'";
        }
    }
    if (req.body.volunteerBirthday.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerBirthday LIKE '%" + req.body.volunteerBirthday + "%'";
        } else {
            FilterQuery += " and v.volunteerBirthday LIKE '%" + req.body.volunteerBirthday + "%'";
        }
    }
    if (req.body.volunteerGender.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerGender LIKE '%" + req.body.volunteerGender + "%'";
        } else {
            FilterQuery += " and v.volunteerGender LIKE '%" + req.body.volunteerGender + "%'";
        }
    }
    if (req.body.volunteerAddress.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerAddress LIKE '%" + req.body.volunteerAddress + "%'";
        } else {
            FilterQuery += " and v.volunteerAddress LIKE '%" + req.body.volunteerAddress + "%'";
        }
    }
    if (FilterQuery.length == (394 + eventID.length)) {
        Query="select e.idevent,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
        + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.eventName" + " from coredump.eventsApplicants ea, coredump.events e, coredump.volunteers v"
        + " where ea.idevent=e.idevent and ea.idvolunteer=v.idvolunteer and ea.idevent=" + eventID + " and applicantsStatus=0;";
        connection.query(Query, function (err, result) {
                
                res.render('eventApplicants', { volunteer: result, panel_contents: "", ApplicantDetail: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px" , buttonAcceptApplicants: "" ,eventname:eventName,idevent:eventID});
            });
    } else {
        connection.query(FilterQuery, function (err, result) {
            if(err){
                console.log(err);
            }
            else if (result.length == 0) {
                res.render('eventApplicants', { volunteer:"", panel_contents: "", ApplicantDetail: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px" , buttonAcceptApplicants: "" ,eventname:eventName,idevent:eventID });
            }
            else {
                res.render('eventApplicants', { volunteer: result, panel_contents: "", ApplicantDetail: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px" , buttonAcceptApplicants: "",eventname:eventName,idevent:eventID  });
            }

        });
    }

}
        
            

















module.exports.postEducationsFilter = function (req, res) {
    FilterQuery = "SELECT * FROM coredump.educations where ";
    if (req.body.educationName.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " educationName LIKE '%" + req.body.educationName + "%'";
        } else {
            FilterQuery += " and educationName LIKE '%" + req.body.educationName + "%'";
        }
    }
    if (req.body.educationDescription.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " educationDescription LIKE '%" + req.body.educationDescription + "%'";
        } else {
            FilterQuery += " and educationDescription LIKE '%" + req.body.educationDescription + "%'";
        }
    }
    if (req.body.educationStatus.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " educationStatus LIKE '%" + req.body.educationStatus + "%'";
        } else {
            FilterQuery += " and educationStatus LIKE '%" + req.body.educationStatus + "%'";
        }
    }
    if (req.body.educationStartingDate.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " educationStartingDate LIKE '%" + req.body.educationStartingDate + "%'";
        } else {
            FilterQuery += " and educationStartingDate LIKE '%" + req.body.educationStartingDate + "%'";
        }
    }
    if (req.body.educationFinishDate.length > 0) {
        if (FilterQuery.length == 40) {
            FilterQuery += " educationFinishDate LIKE '%" + req.body.educationFinishDate + "%'";
        } else {
            FilterQuery += " and educationFinishDate LIKE '%" + req.body.educationFinishDate + "%'";
        }
    }



    if (FilterQuery.length == 40) {
        connection.query("SELECT * FROM coredump.educations; ", function (err, result) {
            res.render('education', { education: result, panel_contents: "", EducationDetail: "visibility:hidden;height:0px", title: "" });
        });
    } else {
        connection.query(FilterQuery, function (err, result) {
            if (result.length == 0) {
                console.log(result.length);
                res.render('education', { education: "", panel_contents: "", Detail: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px" });
            }
            else {
                console.log(result.length);
                res.render('education', { education: result, panel_contents: "", EducationDetail: "visibility:hidden;height:0px", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px" });
            }

        });
    }

}

module.exports.getAddEducation = function (req, res) {
    res.render('addEducation');
}

const upload_education = multer({ storage: storage }).single('picture_education');
module.exports.postAddEducation = function (req, res) {
    upload_education(req, res, function (err) {
        if (err) {
            return res.status(500).send('Dosya yükleme hatası: ' + err.message);
        }

        const file = req.file;
        base64Image = '';
        if (file) {
            // Dosyayı Base64'e dönüştür
            base64Image = file.buffer.toString('base64');
        } 

        // Veritabanına kaydet
        connection.query("INSERT INTO `coredump`.`educations` (`educationName`, `educationDescription`,`educationTeacher`, `educationStatus`, `educationStartingDate`, `educationFinishDate`, `educationLocation`, `educationPhoto`) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [req.body.educationName, req.body.educationDescription, req.body.educationTeacher, req.body.educationStatus, req.body.educationStartingDate, req.body.educationFinishDate, req.body.educationLocation, base64Image],
            function (err, result) {
                if (err) {
                    return res.status(500).send('Veritabanı hatası: ' + err.message);
                }
                // Başarıyla kaydedildiğinde
                res.redirect('/education'); // veya başka bir yanıt
            });
    });
};






module.exports.postEducationDetail = function (req, res) {
    const keys = Object.keys(req.body);


    connection.query("SELECT educationPhoto FROM coredump.educations WHERE ideducation = ?;", [keys], function (err, result) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.length > 0 && result[0].educationPhoto) {
            const base64String = result[0].educationPhoto;
            const filePath = 'img/temp_images/' + keys + '_education.jpg';

            fs.writeFile(filePath, Buffer.from(base64String, 'base64'), (err) => {
                if (err) {
                    console.error('Dosya kaydedilirken bir hata oluştu:', err);
                    return;
                }
                console.log('Resim başarıyla kaydedildi:', filePath);
                setTimeout(() => {
                    fs.unlink(filePath, function (err) {
                        if (err) {
                            console.error('Dosya silinirken bir hata oluştu:', err);
                        } else {
                            console.log('Dosya başarıyla silindi:', filePath);
                        }
                    });
                }, 10000); // 10 seconds delay
            });
        } else {
            console.log('Belirtilen ideducation ile kayıt bulunamadı veya educationPhoto boş.', keys);
        }
    });








    connection.query("SELECT * FROM coredump.educations where ideducation=" + keys + "; ", function (err, result) {

        if (result.length == 0) {
            res.render('educationDetail', { education: "", panel_contents: "", EducationDetail: "visibility:hidden;height:0px", title: "" });
        }
        else {
            res.render('educationDetail', { education: result, panel_contents: "visibility:hidden;height:0px", EducationDetail: "visibility:visible;height:660px", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px" });
        }
    });

}












module.exports.postUpdateEducation = function (req, res) {
    upload.single('picture')(req, res, function (err) {
        if (err) {
            return res.status(400).send('Resim yüklenirken bir hata oluştu.');
        }
        const file = req.file;
        const base64Image = file ? file.buffer.toString('base64') : ''; // Resim yoksa boş bir dize kullanılır

        let UpdateQuery = "UPDATE coredump.educations SET educationName=?, educationDescription=?, educationTeacher=?, " +
            "educationStatus=?, educationStartingDate=?, educationFinishDate=?, " +
            "educationLocation=?" + (base64Image != "" ? ", educationPhoto=?" : "") + " WHERE ideducation=?";

        let queryParams = [req.body.educationName, req.body.educationDescription, req.body.educationTeacher,
        req.body.educationStatus, req.body.educationStartingDate, req.body.educationFinishDate,
        req.body.educationLocation];

        if (base64Image != "") {
            queryParams.push(base64Image);
        }
        queryParams.push(req.body.educationId);

        connection.query(UpdateQuery, queryParams, function (err, result) {
            if (err) {
                console.log(err);
                return res.status(500).json({ error: err.message });
            }
            res.redirect('/education'); // veya başka bir yanıt
        });
    });
};


function openPopUpDeleteEducation(id) {

    document.getElementById("DeleteEducationPopUp").setAttribute('style', 'visibility:visible');
    document.getElementById("Accept").setAttribute('name', id);
}

function closePopUpDeleteEducation(id, education) {
    //education.preducationDefault(); // Preducation the default form submission behavior

    document.getElementById("DeleteEducationPopUp").setAttribute('style', 'visibility:hidden;width:0px;height:0px');
}

module.exports.postDeleteEducation = function (req, res) {

    const keys = Object.keys(req.body);

    if (keys.length > 0) {
        const idToDelete = keys[0];
        connection.query("DELETE FROM coredump.educations where ideducation=" + idToDelete + ";");
        // Burada isteğinizi göndermek veya diğer işlemleri yapmak için dbOperation.postDelete metodunu çağırabilirsiniz.
    } else {
        console.error('No key found in req.body');
    }
    connection.query("SELECT * FROM coredump.educations; ", function (err, result) {
        if (result.length == 0) {
            res.render('education', { education: "", panel_contents: "", EducationDetail: "visibility:hidden;height:0px", title: "" });
        }
        else {
            res.render('education', { education: result, panel_contents: "", EducationDetail: "visibility:hidden;height:0px", title: "" });
        }
    });

}














module.exports.postEducationApplicants = function (req, res) {
    const keys = Object.keys(req.body);
    QueryStr = "select e.ideducation,e.educationName, v.idvolunteer, v.volunteerName, v.volunteerFirstName, v.volunteerLastName,"
        + "v.volunteerEposta, v.volunteerPhoneNo, v.volunteerBirthday, v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.educationName"
        + " from coredump.educationsApplicants ea, coredump.educations e, coredump.volunteers v"
        + " where ea.ideducation=e.ideducation and ea.idvolunteer=v.idvolunteer and ea.ideducation=" + keys[0] + " and applicantsStatus=0;";
    connection.query(QueryStr, function (err, result) {
        console.log(result);
        if (result.length == 0) {
            res.render('educationApplicants', { volunteer: "", ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px",ideducation:keys[0],educationName:keys[1] , buttonAcceptApplicants: ""});
        } else {
            res.render('educationApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px",ideducation:keys[0],educationName:keys[1] , buttonAcceptApplicants: "" });
        }

    });
}



module.exports.postAcceptEducationApplicants = function (req, res) {
    const keys = Object.keys(req.body);
    console.log(keys);
    QueryStr = "update coredump.educationsApplicants SET applicantsStatus=1 where idvolunteer=" + keys[1] + " and ideducation=" + keys[0] + ";";
    connection.query(QueryStr);
    QueryStr = "select e.ideducation, v.idvolunteer, v.volunteerName, v.volunteerFirstName, v.volunteerLastName,"
        + "v.volunteerEposta, v.volunteerPhoneNo, v.volunteerBirthday, v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.educationName"
        + " from coredump.educationsApplicants ea, coredump.educations e, coredump.volunteers v"
        + " where ea.ideducation=e.ideducation and ea.idvolunteer=v.idvolunteer and ea.ideducation=" + keys[0] + " and applicantsStatus=0;";

    connection.query(QueryStr, function (err, result) {
       
        if (err) {
            console.log(err);
        }
        else if (result.length == 0) {
            res.render('educationApplicants', { volunteer: "", ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px",ideducation:keys[0],educationName:keys[2], buttonAcceptApplicants: "" });
        }
        else {
            res.render('educationApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px",ideducation:keys[0],educationName:keys[2], buttonAcceptApplicants: "" });
        }

    });
}

module.exports.postAcceptEducationApplicantsList = function (req, res) {
    const keys = Object.keys(req.body);
    QueryStr = "select e.ideducation, v.idvolunteer, v.volunteerName, v.volunteerFirstName, v.volunteerLastName,"
    + "v.volunteerEposta, v.volunteerPhoneNo, v.volunteerBirthday, v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
    + "e.educationName"
    + " from coredump.educationsApplicants ea, coredump.educations e, coredump.volunteers v"
    + " where ea.ideducation=e.ideducation and ea.idvolunteer=v.idvolunteer and ea.ideducation=" + keys[0] + " and applicantsStatus=1;";

    connection.query(QueryStr, function (err, result) {
   
    if (err) {
        console.log(err);
    }
    else if (result.length == 0) {
        res.render('acceptEducationApplicants', { volunteer: "", ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px",ideducation:keys[0],educationName:keys[1] , buttonAcceptApplicants: ""});
    }
    else {
        res.render('acceptEducationApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px" ,ideducation:keys[0],educationName:keys[1], buttonAcceptApplicants: ""});
    }    

});

}
module.exports.postRejectEducationApplicants = function (req, res) {
    const keys = Object.keys(req.body);
    const educationID = req.body.ideducation;
    const educationName = req.body.educationNameInputForSave;
    console.log(keys);

    QueryStr = "update coredump.educationsApplicants SET applicantsStatus=2 where idvolunteer=" + keys[1] + " and ideducation=" + keys[0] + ";";

    connection.query(QueryStr);
    QueryStr = "select e.ideducation, v.idvolunteer, v.volunteerName, v.volunteerFirstName, v.volunteerLastName,"
        + "v.volunteerEposta, v.volunteerPhoneNo, v.volunteerBirthday, v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.educationName"
        + " from coredump.educationsApplicants ea, coredump.educations e, coredump.volunteers v"
        + " where ea.ideducation=e.ideducation and ea.idvolunteer=v.idvolunteer and ea.ideducation=" + keys[0] + " and applicantsStatus=0;";

    connection.query(QueryStr, function (err, result) {
         
        if (err) {
            console.log(err);
        }
        else if (result.length == 0) {
            res.render('educationApplicants', { volunteer: "", ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px" ,ideducation:keys[0],educationName:keys[2], buttonAcceptApplicants: ""});
        }
        else {
            res.render('educationApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px" ,ideducation:keys[0],educationName:keys[2], buttonAcceptApplicants: ""});
        }        

    });
}

module.exports.postResetApplicationStatusEducation = function (req, res) {

    const keys = Object.keys(req.body);
    const educationID = req.body.ideducation;
    const educationName = req.body.educationNameInputForSave;
    console.log(keys);

    QueryStr = "update coredump.educationsApplicants SET applicantsStatus=0 where idvolunteer=" + keys[1] + " and ideducation=" + keys[0] + ";";

    connection.query(QueryStr);
    QueryStr = "select e.ideducation, v.idvolunteer, v.volunteerName, v.volunteerFirstName, v.volunteerLastName,"
        + "v.volunteerEposta, v.volunteerPhoneNo, v.volunteerBirthday, v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.educationName"
        + " from coredump.educationsApplicants ea, coredump.educations e, coredump.volunteers v"
        + " where ea.ideducation=e.ideducation and ea.idvolunteer=v.idvolunteer and ea.ideducation=" + keys[0] + " and applicantsStatus=1;";
    connection.query(QueryStr, function (err, result) {
        if (result.length == 0) {
            res.render('acceptEducationApplicants', { volunteer: "", ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px" ,ideducation:keys[0],educationName:keys[2], buttonAcceptApplicants: ""});
        }
        else {
            res.render('acceptEducationApplicants', { volunteer: result, ApplicantDetail: "visibility:hidden;height:0px", panel_contents: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px" ,ideducation:keys[0],educationName:keys[2], buttonAcceptApplicants: ""});
        }
    });
}







module.exports.postFilterEducationApplicants = function (req, res) {
    const educationID = req.body.ideducation;
    const educationName = req.body.educationNameInputForSave;
    FilterQuery = "select e.ideducation,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
        + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.educationName" + " from coredump.educationsApplicants ea, coredump.educations e, coredump.volunteers v"
        + " where ea.ideducation=e.ideducation and ea.idvolunteer=v.idvolunteer and ea.ideducation=" + educationID + " and applicantsStatus=0 and ";
    if (req.body.volunteerName.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerName LIKE '%" + req.body.volunteerName + "%'";
        } else {
            FilterQuery += " and v.volunteerName LIKE '%" + req.body.volunteerName + "%'";
        }
    }
    if (req.body.volunteerFirstName.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerFirstName LIKE '%" + req.body.volunteerFirstName + "%'";
        } else {
            FilterQuery += " and v.volunteerFirstName LIKE '%" + req.body.volunteerFirstName + "%'";
        }
    }
    if (req.body.volunteerLastName.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerLastName LIKE '%" + req.body.volunteerLastName + "%'";
        } else {
            FilterQuery += " and v.volunteerLastName LIKE '%" + req.body.volunteerLastName + "%'";
        }
    }
    if (req.body.volunteerEposta.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerEposta LIKE '%" + req.body.volunteerEposta + "%'";
        } else {
            FilterQuery += " and v.volunteerEposta LIKE '%" + req.body.volunteerEposta + "%'";
        }
    }
    if (req.body.volunteerTelNo.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerPhoneNo LIKE '%" + req.body.volunteerTelNo + "%'";
        } else {
            FilterQuery += " and v.volunteerPhoneNo LIKE '%" + req.body.volunteerTelNo + "%'";
        }
    }
    if (req.body.volunteerBirthday.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerBirthday LIKE '%" + req.body.volunteerBirthday + "%'";
        } else {
            FilterQuery += " and v.volunteerBirthday LIKE '%" + req.body.volunteerBirthday + "%'";
        }
    }
    if (req.body.volunteerGender.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerGender LIKE '%" + req.body.volunteerGender + "%'";
        } else {
            FilterQuery += " and v.volunteerGender LIKE '%" + req.body.volunteerGender + "%'";
        }
    }
    if (req.body.volunteerAddress.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerAddress LIKE '%" + req.body.volunteerAddress + "%'";
        } else {
            FilterQuery += " and v.volunteerAddress LIKE '%" + req.body.volunteerAddress + "%'";
        }
    }
    
    if (FilterQuery.length == (422 + educationID.length)) {
        connection.query("select e.ideducation,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
            + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
            + "e.educationName" + " from coredump.educationsApplicants ea, coredump.educations e, coredump.volunteers v"
            + " where ea.ideducation=e.ideducation and ea.idvolunteer=v.idvolunteer and ea.ideducation=" + educationID + " and applicantsStatus=0;", function (err, result) {
                
               
                if (err) {
                    console.log(err);
                }
                else if (result.length == 0) {
                    res.render('educationApplicants', { volunteer: "", panel_contents: "", ApplicantDetail: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px" ,ideducation:educationID,educationName:educationName,buttonAcceptApplicants: ""});
                }
                else {
                    res.render('educationApplicants', { volunteer: result, panel_contents: "", ApplicantDetail: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px" ,ideducation:educationID,educationName:educationName,buttonAcceptApplicants: ""});
                }

            });
    } else {
        connection.query(FilterQuery, function (err, result) {
            if(err){
                console.log(err);
            }
            else if (result.length == 0) {
                res.render('educationApplicants', { volunteer: "", panel_contents: "", ApplicantDetail: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px",ideducation:educationID,educationName:educationName,buttonAcceptApplicants: "" });
            }
            else {
                res.render('educationApplicants', { volunteer: result, panel_contents: "", ApplicantDetail: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px",ideducation:educationID,educationName:educationName,buttonAcceptApplicants: "" });
            }

        });
    }

}

















/*----------------------------------------------------------------------------------------- */


module.exports.postFilterAcceptedEventApplicants = function (req, res) {
    const keys = Object.keys(req.body);
    const eventID = req.body.idevent;
    const eventName = req.body.eventNameInputForSave;
    console.log("eventid:"+keys);
    FilterQuery = "select e.idevent,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
        + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.eventName" + " from coredump.eventsApplicants ea, coredump.events e, coredump.volunteers v"
        + " where ea.idevent=e.idevent and ea.idvolunteer=v.idvolunteer and applicantsStatus=1 and ea.idevent=" + eventID + " and ";
        console.log("Query:"+FilterQuery);
        console.log("length:"+FilterQuery.length);
        console.log("eventid:"+eventID);
    if (req.body.volunteerName.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerName LIKE '%" + req.body.volunteerName + "%'";
        } else {
            FilterQuery += " and v.volunteerName LIKE '%" + req.body.volunteerName + "%'";
        }
    }
    if (req.body.volunteerFirstName.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerFirstName LIKE '%" + req.body.volunteerFirstName + "%'";
        } else {
            FilterQuery += " and v.volunteerFirstName LIKE '%" + req.body.volunteerFirstName + "%'";
        }
    }
    if (req.body.volunteerLastName.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerLastName LIKE '%" + req.body.volunteerLastName + "%'";
        } else {
            FilterQuery += " and v.volunteerLastName LIKE '%" + req.body.volunteerLastName + "%'";
        }
    }
    if (req.body.volunteerEposta.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerEposta LIKE '%" + req.body.volunteerEposta + "%'";
        } else {
            FilterQuery += " and v.volunteerEposta LIKE '%" + req.body.volunteerEposta + "%'";
        }
    }
    if (req.body.volunteerTelNo.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerPhoneNo LIKE '%" + req.body.volunteerTelNo + "%'";
        } else {
            FilterQuery += " and v.volunteerPhoneNo LIKE '%" + req.body.volunteerTelNo + "%'";
        }
    }
    if (req.body.volunteerBirthday.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerBirthday LIKE '%" + req.body.volunteerBirthday + "%'";
        } else {
            FilterQuery += " and v.volunteerBirthday LIKE '%" + req.body.volunteerBirthday + "%'";
        }
    }
    if (req.body.volunteerGender.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerGender LIKE '%" + req.body.volunteerGender + "%'";
        } else {
            FilterQuery += " and v.volunteerGender LIKE '%" + req.body.volunteerGender + "%'";
        }
    }
    if (req.body.volunteerAddress.length > 0) {
        if (FilterQuery.length == (394 + eventID.length)) {
            FilterQuery += " v.volunteerAddress LIKE '%" + req.body.volunteerAddress + "%'";
        } else {
            FilterQuery += " and v.volunteerAddress LIKE '%" + req.body.volunteerAddress + "%'";
        }
    }
    if (FilterQuery.length == (394 + eventID.length)) {
        Query="select e.idevent,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
        + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.eventName" + " from coredump.eventsApplicants ea, coredump.events e, coredump.volunteers v"
        + " where ea.idevent=e.idevent and ea.idvolunteer=v.idvolunteer and ea.idevent=" + eventID + " and applicantsStatus=1;";
        connection.query(Query, function (err, result) {
                
                res.render('eventApplicants', { volunteer: result, panel_contents: "", ApplicantDetail: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px" , buttonAcceptApplicants: "" ,eventname:eventName,idevent:eventID});
            });
    } else {
        connection.query(FilterQuery, function (err, result) {
            if(err){
                console.log(err);
            }
            else if (result.length == 0) {
                res.render('eventApplicants', { volunteer:"", panel_contents: "", ApplicantDetail: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px" , buttonAcceptApplicants: "" ,eventname:eventName,idevent:eventID });
            }
            else {
                res.render('eventApplicants', { volunteer: result, panel_contents: "", ApplicantDetail: "", title: "", DeleteEventPopUp: "visibility:hidden;height:0px" , buttonAcceptApplicants: "",eventname:eventName,idevent:eventID  });
            }

        });
    }
    console.log(keys) ;
    console.log(req.body.volunteerName);
    console.log(req.body.volunteerFirstName);
    console.log(req.body.idevent);

}




module.exports.postFilterAcceptedEducationApplicants = function (req, res) {
    console.log("bu bizim idEducationApplicant no:", req.body.idEducationApplicants);
    const educationID = req.body.ideducation;
    const educationName = req.body.educationNameInputForSave;
    FilterQuery = "select e.ideducation,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
        + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
        + "e.educationName" + " from coredump.educationsApplicants ea, coredump.educations e, coredump.volunteers v"
        + " where ea.ideducation=e.ideducation and ea.idvolunteer=v.idvolunteer and ea.ideducation=" + educationID + " and applicantsStatus=1 and ";
    if (req.body.volunteerName.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerName LIKE '%" + req.body.volunteerName + "%'";
        } else {
            FilterQuery += " and v.volunteerName LIKE '%" + req.body.volunteerName + "%'";
        }
    }
    if (req.body.volunteerFirstName.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerFirstName LIKE '%" + req.body.volunteerFirstName + "%'";
        } else {
            FilterQuery += " and v.volunteerFirstName LIKE '%" + req.body.volunteerFirstName + "%'";
        }
    }
    if (req.body.volunteerLastName.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerLastName LIKE '%" + req.body.volunteerLastName + "%'";
        } else {
            FilterQuery += " and v.volunteerLastName LIKE '%" + req.body.volunteerLastName + "%'";
        }
    }
    if (req.body.volunteerEposta.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerEposta LIKE '%" + req.body.volunteerEposta + "%'";
        } else {
            FilterQuery += " and v.volunteerEposta LIKE '%" + req.body.volunteerEposta + "%'";
        }
    }
    if (req.body.volunteerTelNo.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerPhoneNo LIKE '%" + req.body.volunteerTelNo + "%'";
        } else {
            FilterQuery += " and v.volunteerPhoneNo LIKE '%" + req.body.volunteerTelNo + "%'";
        }
    }
    if (req.body.volunteerBirthday.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerBirthday LIKE '%" + req.body.volunteerBirthday + "%'";
        } else {
            FilterQuery += " and v.volunteerBirthday LIKE '%" + req.body.volunteerBirthday + "%'";
        }
    }
    if (req.body.volunteerGender.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerGender LIKE '%" + req.body.volunteerGender + "%'";
        } else {
            FilterQuery += " and v.volunteerGender LIKE '%" + req.body.volunteerGender + "%'";
        }
    }
    if (req.body.volunteerAddress.length > 0) {
        if (FilterQuery.length == (422 + educationID.length)) {
            FilterQuery += " v.volunteerAddress LIKE '%" + req.body.volunteerAddress + "%'";
        } else {
            FilterQuery += " and v.volunteerAddress LIKE '%" + req.body.volunteerAddress + "%'";
        }
    }
    
    if (FilterQuery.length == (422 + educationID.length)) {
        connection.query("select e.ideducation,v.idvolunteer,v.volunteerName,v.volunteerFirstName,v.volunteerLastName,"
            + "v.volunteerEposta,v.volunteerPhoneNo,v.volunteerBirthday,v.volunteerGender,v.volunteerAddress,v.volunteerBlacklist,"
            + "e.educationName" + " from coredump.educationsApplicants ea, coredump.educations e, coredump.volunteers v"
            + " where ea.ideducation=e.ideducation and ea.idvolunteer=v.idvolunteer and ea.ideducation=" + educationID + " and applicantsStatus=1;", function (err, result) {
                
               
                if (err) {
                    console.log(err);
                }
                else if (result.length == 0) {
                    res.render('educationApplicants', { volunteer: "", panel_contents: "", ApplicantDetail: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px" ,ideducation:educationID,educationName:educationName,buttonAcceptApplicants: ""});
                }
                else {
                    res.render('educationApplicants', { volunteer: result, panel_contents: "", ApplicantDetail: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px" ,ideducation:educationID,educationName:educationName,buttonAcceptApplicants: ""});
                }

            });
    } else {
        connection.query(FilterQuery, function (err, result) {
            if(err){
                console.log(err);
            }
            else if (result.length == 0) {
                res.render('educationApplicants', { volunteer: "", panel_contents: "", ApplicantDetail: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px",ideducation:educationID,educationName:educationName,buttonAcceptApplicants: "" });
            }
            else {
                res.render('educationApplicants', { volunteer: result, panel_contents: "", ApplicantDetail: "", title: "", DeleteEducationPopUp: "visibility:hidden;height:0px",ideducation:educationID,educationName:educationName,buttonAcceptApplicants: "" });
            }

        });
    }

}