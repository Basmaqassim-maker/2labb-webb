"use strict";

var baseURL = "https://api.sr.se/api/v2/";
var audio = new Audio();
var channelsData = [];

document.addEventListener("DOMContentLoaded", function () {

    // Hämta alla kanaler EN gång
    fetch(baseURL + "channels?size=100&format=json")
        .then(function (response) {
            return response.text();
        })
        .then(function (data) {
            var jsonData = JSON.parse(data);
            channelsData = jsonData.channels;

            for (var i = 0; i < channelsData.length; i++) {

                // Navigation
                document.getElementById("mainnavlist").innerHTML +=
                    "<li data-id='" + channelsData[i].id + "'>" +
                    "<img src='" + channelsData[i].image + "'alt='logo' style='width:1.5rem'> " +
                    channelsData[i].name +
                    "</li>";

                // Dropdown
                document.getElementById("searchProgram").innerHTML +=
                    "<option value='" + channelsData[i].id + "'>" +
                    channelsData[i].name +
                    "</option>";
            }
        });

    // Sök program via knapp
    document.getElementById("searchbutton").addEventListener("click",
function () {

        var channelid = document.getElementById("searchProgram").value;
        document.getElementById("info").innerHTML = "";

        fetch(baseURL + "scheduledepisodes?channelid=" + channelid +"&format=json")
            .then(function (response) {
                return response.text();
            })
            .then(function (data) {
                var jsonData = JSON.parse(data);

                for (var i = 0; i < jsonData.schedule.length; i++) {
                    var start = newDate(parseInt(jsonData.schedule[i].starttimeutc.substr(6)));
                    document.getElementById("info").innerHTML +=
                        "<h1>" + jsonData.schedule[i].title + "</h1>" +
                        "<h3>" + jsonData.schedule[i].description + "</h3>" +
                        "<p>" + start + "</p><hr>";
                }
            });
    });

    // Klick på kanal i menyn
    document.getElementById("mainnavlist").addEventListener("click",
function (e) {

        var li = e.target.closest("li");
        if (!li) return;

        var channelid = li.getAttribute("data-id");

        for (var i = 0; i < channelsData.length; i++) {
            if (channelsData[i].id == channelid) {

                var channel = channelsData[i];
                document.getElementById("info").innerHTML = "";
                document.getElementById("searchProgram").value = channelid;

                document.getElementById("info").innerHTML +=
                    "<h1>" + channel.name + "</h1>" +
                    "<p>" + channel.tagline + "</p>" +
                    "<a href='" + channel.siteurl + "'target='_blank'>Länk</a><hr>";

                // Spela ljud
                audio.pause();
                audio.src = channel.liveaudio.url;
                audio.play();

                // Låtinfo
                fetch(baseURL + "playlists/rightnow?channelid=" +channelid + "&format=json")
                    .then(function (resp) {
                        return resp.text();
                    })
                    .then(function (Data) {
                        var JsonData = JSON.parse(Data);
                        var prev = JsonData.playlist.previoussong.description;
                        var next = JsonData.playlist.nextsong
                            ? JsonData.playlist.nextsong.description
                            : "N/A";

                        document.getElementById("info").innerHTML +=
                            "<p>Previous: " + prev + "</p>" +
                            "<p>Next: " + next + "</p>";
                    });
            }
        }
    });
});