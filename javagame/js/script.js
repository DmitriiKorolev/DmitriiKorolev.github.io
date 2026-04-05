// Pelikartta
document.addEventListener("DOMContentLoaded", function () {
  const map = [];

  map[0] = "Vanha linnantorni";
  map[1] = "Syvä kaivo";
  map[2] = "Aurinkoinen metsäaukio";
  map[3] = "Nukkuva lohikäärme";
  map[4] = "Kapea metsäpolku";
  map[5] = "Vanha portti";
  map[6] = "Joen ranta";
  map[7] = "Tyhjä puopenkki";
  map[8] = "Vanha mökki, sisältä kuuluu musiikkia";
  map[9] = "Maaginen puutarha";

  const images = [];

  images[0] = "torni.jpg";
  images[1] = "kaivo.jpg";
  images[2] = "aukio.jpg";
  images[3] = "dragon.jpg";
  images[4] = "polku.jpg";
  images[5] = "portti.jpg";
  images[6] = "joki.jpg";
  images[7] = "penkki.jpg";
  images[8] = "mokki.jpg";
  images[9] = "garden.png";

  const blockMessages = [];

  blockMessages[0] = "Haluamasi reitti on liian vaarallinen.";
  blockMessages[1] = "Salaperäinen voima estää liikkumisen tuohon suuntaan.";
  blockMessages[2] = "Vaikeakulkuinen pusikko estää liikkumisen.";
  blockMessages[3] = "Et pääse ohittamaan lohikäärmettä sitä kautta.";
  blockMessages[4] = "";
  blockMessages[5] = "Portti sulkeutui.";
  blockMessages[6] = "Joki on liian syvä ylitettäväksi.";
  blockMessages[7] = "Metsä on liian tiheä kuljettavaksi.";
  blockMessages[8] = "Olet liian peloissasi mennäksesi tuohon suuntaan.";
  blockMessages[9] = "Et voi menna pidemmalle.";

  let mapLocation = 4;

  console.log(map[mapLocation]);
  const image = document.querySelector("#image");
  const output = document.querySelector("#output");
  const input = document.querySelector("#input");
  const button = document.querySelector("#button");
  button.style.cursor = "pointer";
  button.addEventListener("click", clickHandler, false);

  output.innerHTML = "Sijaintisi on: " + map[mapLocation];

  // Pelaajan syote
  let playersInput = "";
  // Pelin viesti
  let gameMessage = "";

  // Pelissa olevat esineet
  let items = ["kivi", "jousi"];
  let itemLocations = [6, 2];
  let backPack = [];
  let knownItems = ["huilu", "kivi", "miekka", "amuletti", "jousi"];
  let item = "";

  // Pelaajan kaytossa olevat toiminnnot
  const actionsForPlayer = [
    "pohjoinen",
    "itä",
    "etelä",
    "länsi",
    "poimi",
    "käytä",
    "jätä",
  ];
  let action = "";
  let selectedItem = "";

  let dragonDefeated = false;

  // Liikkuminen nuolinäppäimillä
  document.addEventListener("keydown", function (event) {
    // Liikkuminen
    let suunta = "";

    if (event.key === "ArrowUp") {
      suunta = "pohjoinen";
    }
    if (event.key === "ArrowDown") {
      suunta = "etelä";
    }
    if (event.key === "ArrowLeft") {
      suunta = "länsi";
    }
    if (event.key === "ArrowRight") {
      suunta = "itä";
    }

    if (suunta !== "") {
      event.preventDefault();
      input.value = suunta;
      playGame();
      return;
    }

    if (event.code === "Digit1") {
      event.preventDefault();
      if (backPack[0] !== undefined) {
        selectedItem = backPack[0];
        highlightSelectedItem();
        gameMessage = "Valittu: " + selectedItem;
        render();
      }
      return;
    }
    if (event.code === "Digit2") {
      event.preventDefault();
      if (backPack[1] !== undefined) {
        selectedItem = backPack[1];
        highlightSelectedItem();
        gameMessage = "Valittu: " + selectedItem;
        render();
      }
      return;
    }
    if (event.code === "Digit3") {
      event.preventDefault();
      if (backPack[2] !== undefined) {
        selectedItem = backPack[2];
        highlightSelectedItem();
        gameMessage = "Valittu: " + selectedItem;
        render();
      }
      return;
    }
    if (event.code === "Digit4") {
      event.preventDefault();
      if (backPack[3] !== undefined) {
        selectedItem = backPack[3];
        highlightSelectedItem();
        gameMessage = "Valittu: " + selectedItem;
        render();
      }
      return;
    }
    if (event.code === "Digit5") {
      event.preventDefault();
      if (backPack[4] !== undefined) {
        selectedItem = backPack[4];
        highlightSelectedItem();
        gameMessage = "Valittu: " + selectedItem;
        render();
      }
      return;
    }

    if (event.code === "Space") {
      event.preventDefault();
      for (let i = 0; i < items.length; i++) {
        if (itemLocations[i] === mapLocation) {
          item = items[i];
          takeItem();
          render();
          break;
        }
      }
      return;
    }

    if (event.code === "KeyE") {
      event.preventDefault();
      if (selectedItem !== "") {
        item = selectedItem;
        useItem();
        render();
      } else {
        gameMessage = "Valitse ensin esine inventaariosta (klikkaa esinettä).";
        render();
      }
      return;
    }

    if (event.code === "KeyQ") {
      event.preventDefault();
      if (selectedItem !== "") {
        item = selectedItem;
        leaveItem();
        render();
      } else {
        gameMessage = "Valitse ensin esine inventaariosta (klikkaa esinettä).";
        render();
      }
      return;
    }
  });

  function clickHandler() {
    console.log("Nappia painettu");
    playGame();
  }

  function playGame() {
    // Lue palaajan syote
    playersInput = input.value.toLowerCase();
    console.log(playersInput);

    gameMessage = "";
    action = "";

    for (let i = 0; i < actionsForPlayer.length; i++) {
      if (playersInput.indexOf(actionsForPlayer[i]) !== -1) {
        action = actionsForPlayer[i];
        console.log("Pelaajan valinta: " + action);
        break;
      }
    }

    for (let i = 0; i < knownItems.length; i++) {
      if (playersInput.indexOf(knownItems[i]) !== -1) {
        item = knownItems[i];
        console.log("Pelaajan valinta esine: " + item);
        break;
      }
    }

    switch (action) {
      case "pohjoinen":
        if (mapLocation === 9) {
          gameMessage =
            "Olet maagisessa puutarhassa. Seikkailusi on päättynyt! Voit aloittaa uuden pelin.";
        } else if (mapLocation >= 3) {
          mapLocation -= 3;
        } else {
          gameMessage = blockMessages[mapLocation];
        }
        break;

      case "itä":
        if (mapLocation === 9) {
          gameMessage =
            "Olet maagisessa puutarhassa. Seikkailusi on päättynyt! Voit aloittaa uuden pelin.";
        } else if (dragonDefeated === true && mapLocation === 5) {
          mapLocation = 9;
          gameMessage = "Portti avautuu! Astut maagiseen puutarhaan.";
        } else if (mapLocation % 3 != 2) {
          mapLocation += 1;
        } else {
          gameMessage = blockMessages[mapLocation];
        }
        break;

      case "etelä":
        if (mapLocation === 9) {
          gameMessage =
            "Olet maagisessa puutarhassa. Seikkailusi on päättynyt! Voit aloittaa uuden pelin.";
        } else if (mapLocation < 6) {
          mapLocation += 3;
        } else {
          gameMessage = blockMessages[mapLocation];
        }
        break;

      case "länsi":
        if (mapLocation === 9) {
          gameMessage =
            "Olet maagisessa puutarhassa. Seikkailusi on päättynyt! Voit aloittaa uuden pelin.";
        } else if (mapLocation % 3 != 0) {
          mapLocation -= 1;
        } else {
          gameMessage = blockMessages[mapLocation];
        }
        break;

      case "poimi":
        takeItem();
        break;

      case "käytä":
        useItem();
        break;

      case "jätä":
        leaveItem();
        break;

      default:
        gameMessage = "Tuntematon toiminto";
    }
    render();
  }

  function takeItem() {
    const itemIndexNumber = items.indexOf(item);
    if (
      itemIndexNumber !== -1 &&
      itemLocations[itemIndexNumber] === mapLocation
    ) {
      gameMessage = "Poimit esineen " + item;
      backPack.push(item);
      items.splice(itemIndexNumber, 1);
      itemLocations.splice(itemIndexNumber, 1);
    } else {
      gameMessage = "Et voi tehda tata toimintoa";
    }
  }

  function useItem() {
    const backPackIndexNumber = backPack.indexOf(item);

    if (backPackIndexNumber === -1) {
      gameMessage = "Sinulla ei ole sita mukana";
      return;
    }

    if (backPack.length === 0) {
      gameMessage = "Sinulla ei ole repussa mitaan.";
      return;
    }

    if (item === "kivi") {
      if (mapLocation === 1) {
        gameMessage =
          "Pudotat kiven kaivoon. Syvyyksista kuuluu taianomainen aaani! Kaivon reunalla kimaltaa hopeinen huilu.";
        backPack.splice(backPackIndexNumber, 1);
        items.push("huilu");
        itemLocations.push(1);
      } else {
        gameMessage = "Pyorittelet kivea taskussasi.";
      }
      return;
    }

    if (item === "huilu") {
      if (mapLocation === 8) {
        gameMessage = "Soitat huilua. Seinälta putoaa vanha miekka!";
        items.push("miekka");
        itemLocations.push(8);
      } else {
        gameMessage = "Kaunis musiikki kaikuu ymparillasi.";
      }
      return;
    }

    if (item === "miekka") {
      if (mapLocation === 3) {
        gameMessage =
          "⚔️ VOITTO! Lohikäärme on kukistettu! Amuletti on nyt repussasi. Portti itään on auki! ⚔️";
        dragonDefeated = true;
        backPack.splice(backPackIndexNumber, 1);
        backPack.push("amuletti");
      } else {
        gameMessage = "Heiluttelet miekkaa tylsistyneena.";
      }
      return;
    }

    if (item === "jousi") {
      if (mapLocation === 9) {
        gameMessage =
          "🏹 Ammut kultaisen omenan puusta! Olet suorittanut pelin loppuun! Onnittelut! 🍎✨";
        setTimeout(function () {
          alert(
            "🏆 ONNITELUT! Olet suorittanut pelin loppuun! 🏆\n\nLöysit maagisen puutarhan ja ammuit kultaisen omenan!",
          );
        }, 100);
      } else if (mapLocation === 3) {
        gameMessage =
          "Ammut jousella lohikaarmetta kohti, mutta nuolet eivat lapi lohikaarmeen suomujen. Tarvitset vahvemman aseen!";
      } else if (mapLocation === 2) {
        gameMessage =
          "Ammut jousella villisian. Osuit! Paistat saaliin nuotiolla ja syot hyvin. Nam!";
      } else {
        gameMessage = "Jousi ei ole tassa paikassa hyodyllinen.";
      }
      return;
    }

    if (item === "amuletti") {
      gameMessage =
        "Amuletti muistuttaa voitostasi lohikäärmeestä. Se loistaa heikosti maagista valoa.";
      return;
    }
  }

  function leaveItem() {
    if (backPack.length != 0) {
      const backPackIndexNumber = backPack.indexOf(item);
      if (backPackIndexNumber != -1) {
        gameMessage = "Jatit esineen: " + item;
        items.push(backPack[backPackIndexNumber]);
        itemLocations.push(mapLocation);
        backPack.splice(backPackIndexNumber, 1);
      } else {
        gameMessage = "et voi tehda tata.";
      }
    } else {
      gameMessage = "Sinulla ei ole mitaan mukana.";
    }
  }

  // Inventory
  const inventoryContent = document.getElementById("inventoryContent");
  const inventoryToggle = document.getElementById("inventoryToggle");
  const inventoryHeader = document.getElementById("inventoryHeader");

  let isInventoryCollapsed = true;

  inventoryContent.classList.add("collapsed");
  inventoryToggle.innerHTML = "▶";

  if (inventoryHeader !== null) {
    inventoryHeader.addEventListener("click", function () {
      if (isInventoryCollapsed === false) {
        inventoryContent.classList.add("collapsed");
        inventoryToggle.innerHTML = "▶";
        isInventoryCollapsed = true;
      } else {
        inventoryContent.classList.remove("collapsed");
        inventoryToggle.innerHTML = "▼";
        isInventoryCollapsed = false;
      }
    });
  }

  // Mini-map
  const minimapContent = document.getElementById("minimapContent");
  const minimapToggle = document.getElementById("minimapToggle");
  const minimapHeader = document.getElementById("minimapHeader");

  let isMinimapCollapsed = true;

  minimapContent.classList.add("collapsed");
  minimapToggle.innerHTML = "▶";

  if (minimapHeader !== null) {
    minimapHeader.addEventListener("click", function () {
      if (isMinimapCollapsed === false) {
        minimapContent.classList.add("collapsed");
        minimapToggle.innerHTML = "▶";
        isMinimapCollapsed = true;
      } else {
        minimapContent.classList.remove("collapsed");
        minimapToggle.innerHTML = "▼";
        isMinimapCollapsed = false;
      }
    });
  }

  function updateMinimap() {
    const minimapContainer = document.getElementById("minimap");
    if (minimapContainer === null) {
      return;
    }

    let html = '<div class="minimap-grid">';

    for (let i = 0; i < 9; i++) {
      let cellClass = "minimap-cell";
      let content = "·";

      if (i === mapLocation) {
        cellClass = "minimap-cell current";
        content =
          '<img src="images/icons/player.png" class="minimap-player" alt="player">';
      }

      html = html + '<div class="' + cellClass + '">' + content + "</div>";
    }

    html = html + "</div>";
    minimapContainer.innerHTML = html;
  }

  function highlightSelectedItem() {
    const allSlots = document.querySelectorAll(".inventory-slot");
    for (let j = 0; j < allSlots.length; j++) {
      allSlots[j].classList.remove("selected");
    }
    const slots = document.querySelectorAll(".inventory-slot");
    for (let i = 0; i < slots.length; i++) {
      const itemName = slots[i].getAttribute("data-item");
      if (itemName === selectedItem) {
        slots[i].classList.add("selected");
      }
    }
  }

  function updateInventoryDisplay() {
    const inventoryContainer = document.getElementById("inventoryItems");
    if (inventoryContainer === null) {
      return;
    }

    if (backPack.length === 0) {
      inventoryContainer.innerHTML =
        '<div class="inventory-slot empty">Tyhjä</div>';
      return;
    }

    let html = "";
    let itemName = "";
    let imageFile = "";
    let displayName = "";

    for (let i = 0; i < backPack.length; i++) {
      itemName = backPack[i];

      if (itemName === "kivi") {
        imageFile = "kivi.png";
        displayName = "Kivi";
      }
      if (itemName === "huilu") {
        imageFile = "huilu.png";
        displayName = "Huilu";
      }
      if (itemName === "miekka") {
        imageFile = "miekka.png";
        displayName = "Miekka";
      }
      if (itemName === "amuletti") {
        imageFile = "amuletti.png";
        displayName = "Amuletti";
      }
      if (itemName === "jousi") {
        imageFile = "jousi.png";
        displayName = "Jousi";
      }

      html = html + '<div class="inventory-slot" data-item="' + itemName + '">';
      html =
        html +
        '<img src="images/icons/' +
        imageFile +
        '" class="inventory-icon" alt="' +
        displayName +
        '">';
      html = html + '<div class="inventory-name">' + displayName + "</div>";
      html = html + "</div>";
    }

    inventoryContainer.innerHTML = html;

    const slots = document.querySelectorAll(".inventory-slot");
    for (let i = 0; i < slots.length; i++) {
      slots[i].addEventListener("click", function () {
        const itemName = this.getAttribute("data-item");
        if (itemName !== null) {
          selectedItem = itemName;
          const allSlots = document.querySelectorAll(".inventory-slot");
          for (let j = 0; j < allSlots.length; j++) {
            allSlots[j].classList.remove("selected");
          }
          this.classList.add("selected");
          gameMessage = "Valittu: " + selectedItem;
          render();
        }
      });
    }
  }

  function render() {
    // Paivitaa kuva
    image.src = "images/" + images[mapLocation];
    // paivita sijainti naytolla
    output.innerHTML = "<b>Sijaintisi on: </b>" + map[mapLocation];
    // Pelin viesti
    if (gameMessage.indexOf("VOITTO") !== -1) {
      output.innerHTML =
        output.innerHTML +
        '<br><div class="victory-message">' +
        gameMessage +
        "</div>";
    } else {
      output.innerHTML = output.innerHTML + "<br>" + gameMessage;
    }
    // Esineet pelissa
    for (let i = 0; i < items.length; i++) {
      if (mapLocation === itemLocations[i]) {
        output.innerHTML = output.innerHTML + "<br> Naet esineen: " + items[i];
      }
    }
    if (backPack.length > 0) {
      output.innerHTML = output.innerHTML + "<br>Mukanasi on: " + backPack;
    }
    console.log("Pelissa: " + items);
    console.log("Repussa: " + backPack);

    updateMinimap();
    updateInventoryDisplay();
  }

  // Reset game function
  function resetGame() {
    mapLocation = 4;
    items = ["kivi", "jousi"];
    itemLocations = [6, 2];
    backPack = [];
    gameMessage = "";
    dragonDefeated = false;
    selectedItem = "";
    render();
    gameMessage = "Peli on aloitettu alusta. Onnea seikkailuun!";
    render();
  }
  // Varmistetaan että peli alkaa oikeasta paikasta
  mapLocation = 4;
  render();
  // Läpipeluohje
  const helpButton = document.getElementById("helpButton");

  // modal elementti
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.style.display = "none";
  modal.innerHTML = `
    <div class="modal-content">
      <span class="close">&times;</span>
      <h3>📜 Läpipeluohje</h3>
      <ol>
        <li><strong>Mene etelään, sitten länteen</strong> → Joen ranta (6)</li>
        <li><strong>Poimi kivi</strong> (välilyönti tai "poimi kivi")</li>
        <li><strong>Mene pohjoiseen, pohjoiseen, itään</strong> → Syvä kaivo (1)</li>
        <li><strong>Valitse kivi</strong> (paina 1) <strong>ja käytä se</strong> (paina E tai "käytä kivi") → huilu ilmestyy</li>
        <li><strong>Poimi huilu</strong> (välilyönti)</li>
        <li><strong>Mene etelään, etelään, itään</strong> → Vanha mökki (8)</li>
        <li><strong>Valitse huilu</strong> (paina 1) <strong>ja käytä se</strong> (paina E) → miekka ilmestyy</li>
        <li><strong>Poimi miekka</strong> (välilyönti)</li>
        <li><strong>Mene länteen, länteen, pohjoiseen</strong> → Nukkuva lohikäärme (3)</li>
        <li><strong>Valitse miekka</strong> (paina 2) <strong>ja käytä se</strong> (paina E) → VOITTO!</li>
              
        </ol>
      <h4>🏹 Lisäsisältö:</h4>
      <ul>
        <li><strong>Aurinkoinen metsäaukio (2):</strong> Poimi jousi ja käytä sitä metsästääksesi villisikaa!</li>
        <li><strong>Voiton jälkeen:</strong> Mene portille (5) ja itään → <strong>Maaginen puutarha (9)</strong> odottaa tutkimusmatkailijaa!</li>
        <li><strong>Maaginen puutarha (9):</strong> Ammu jousella kultaista omenaa ja voita peli!</li>
        </ul>
      <p><strong>🎮 Pikanäppäimet:</strong> ↑ ↓ ← → = liiku | 1-5 = valitse esine | E = käytä | Q = jätä | Space = poimi</p>
      <p><strong>📦 Esineiden järjestys inventaariossa:</strong> 1 = ensimmäinen, 2 = toinen, 3 = kolmas jne.</p>
    </div>
  `;
  document.body.appendChild(modal);

  const closeBtn = modal.querySelector(".close");

  if (helpButton !== null) {
    helpButton.addEventListener("click", function () {
      modal.style.display = "block";
    });
  }

  if (closeBtn !== null) {
    closeBtn.addEventListener("click", function () {
      modal.style.display = "none";
    });
  }

  window.addEventListener("click", function (event) {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  });

  // Reset button
  const resetButton = document.getElementById("resetButton");
  if (resetButton !== null) {
    resetButton.addEventListener("click", function () {
      resetGame();
    });
  }
});
