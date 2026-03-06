console.log("Hello Everyone!...");

async function getsongs() {
  let data = await fetch("http://127.0.0.1:3000/songs/");
  let response = await data.text();
  let div = document.createElement("div");
  div.innerHTML = response;
  let as = div.getElementsByTagName("a");
  let songs = [];
  for (let i = 0; i < as.length; i++) {
    const element = as[i];
    if (element.href.endsWith("m4a")) {
      songs.push(element.href);
    }
  }
  return songs;
}
async function main() {
  let songs = await getsongs();
  

  let currentAudio = null;
  const playmusic = (track) => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    currentAudio = new Audio(track);
    currentAudio.addEventListener('loadedmetadata', () => {
      const minutes = Math.floor(currentAudio.duration / 60);
      const seconds = Math.floor(currentAudio.duration % 60);
      const duration = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      document.querySelector("#duration-time").innerHTML = duration;
    });
    currentAudio.addEventListener('timeupdate', () => {
      const currentMinutes = Math.floor(currentAudio.currentTime / 60);
      const currentSeconds = Math.floor(currentAudio.currentTime % 60);
      const currentTime = `${currentMinutes.toString().padStart(2, '0')}:${currentSeconds.toString().padStart(2, '0')}`;
      document.querySelector("#current-time").innerHTML = currentTime;

      // Set the left position of the circle based on the current time
      const percentage = (currentAudio.currentTime / currentAudio.duration) * 100;
      document.querySelector(".circle").style.left = `${percentage}%`;
    });
    const playButton = document.querySelector("#playbtn");
    if (playButton) {
      playButton.src = "images/pause.svg";
    } else {
      console.error("Play button element not found");
    }
    currentAudio.play();
  };
  let currentIndex = 0;
  for (const element of songs) {
    document
      .querySelector(".songslist")
      .getElementsByTagName("ul")[0]
      .insertAdjacentHTML(
        "beforeend",
        `<li>
      <img style="filter: invert(1);"  src="images/music.svg" alt="logo">
      <div>
        ${element.split(/songs/)[1].replaceAll("%", "-")}
      <p style="display: none;">${element}</p>
      </div>
      <div><img style="filter: invert(1);"  src="images/playnow.svg" alt="logo"></div>
                </li>`
      );
  
    Array.from(document.getElementsByClassName("poster")).forEach((e) => {
      e.addEventListener("click", () => {
        document.querySelector(".songslist").style.zIndex = "1";
        document.querySelector(".playbar").style.zIndex = "1";
      });
    });
  }
  document.querySelector(".crossbtn").addEventListener("click", () => {
    document.querySelector(".songslist").style.zIndex = "-1";
    document.querySelector(".playbar").style.zIndex = "-1";
  });

  Array.from(
    document.querySelector(".songslist ul").getElementsByTagName("li")
  ).forEach((e) => {
    e.addEventListener("click", () => {
      let data = e.querySelector("div p").innerHTML.trim();
      currentIndex = songs.indexOf(data);
      playmusic(data)
      document.querySelector(".p-s-name").innerHTML=`${data.split(/songs/)[1].replaceAll("%", "-")}`
    });
  });
  const playButton = document.querySelector("#playbtn");
  if (playButton) {
    playButton.addEventListener("click", () => {
      if (!currentAudio) {
        console.error("No audio loaded to play/pause");
        return;
      }
      if (currentAudio.paused) {
        currentAudio.play();
        playButton.src = "images/pause.svg";
      } else {
        currentAudio.pause();
        playButton.src = "images/play.svg";
      }
    });
  } else {
    console.error("#playbtn element not found");
  }
  document.querySelector(".seekbar").addEventListener("click", (event) => {
    if (!currentAudio) {
      console.error("No audio loaded");
      return;
    }
    const seekbar = document.querySelector(".seekbar");
    const circle = document.querySelector(".circle");
    const seekbarRect = seekbar.getBoundingClientRect();
    const seekbarWidth = seekbar.offsetWidth;
    const clickX = event.clientX - seekbarRect.left;
    let percentage = clickX / seekbarWidth;
    percentage = Math.max(0, Math.min(1, percentage));
    const newTime = percentage * currentAudio.duration;

    currentAudio.currentTime = newTime;
    currentAudio.play();
    const playBtn = document.querySelector("#playbtn");
    if (playBtn) playBtn.src = "images/pause.svg";

    // Smoothly animate the circle to the new position just for the seek action.
    if (circle) {
      circle.style.transition = "left 300ms ease";
      circle.style.left = `${percentage * 100}%`;
      // Remove the transition once it's finished so continuous updates don't animate.
      circle.addEventListener(
        "transitionend",
        () => {
          circle.style.transition = "";
        },
        { once: true }
      );
    }
  });
  document.querySelector("#prevbtn").addEventListener("click", () => {
    if (!songs.length) return;
    currentIndex = (currentIndex - 1 + songs.length) % songs.length;
    playmusic(songs[currentIndex]);
    document.querySelector(".p-s-name").innerHTML = songs[currentIndex].split(/songs/)[1].replaceAll("%", "-");
  });

  document.querySelector("#nextbtn").addEventListener("click", () => {
    if (!songs.length) return;
    currentIndex = (currentIndex + 1) % songs.length;
    playmusic(songs[currentIndex]);
    document.querySelector(".p-s-name").innerHTML = songs[currentIndex].split(/songs/)[1].replaceAll("%", "-");
  });
}
main();
