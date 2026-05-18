let weatherData = [];
let exchangeData;
let cities = [
  { name: "MADRID", icon: "Alcalá", lat: 40.41, lon: -3.70 },
  { name: "PARÍS", icon: "Eiffel", lat: 48.85, lon: 2.35 },
  { name: "BERLÍN", icon: "Brandenburg", lat: 52.52, lon: 13.41 },
  { name: "ROMA", icon: "Colosseum", lat: 41.89, lon: 12.51 },
  { name: "LONDRES", icon: "BigBen", lat: 51.50, lon: -0.12 }
];

// Endpoint público sin necesidad de API KEY
let currencyUrl = "https://open.er-api.com/v6/latest/EUR";

function preload() {
  // Carga de Clima
  for (let city of cities) {
    let url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`;
    weatherData.push(loadJSON(url));
  }
  
  // Carga de Divisas (Pública)
  exchangeData = loadJSON(currencyUrl);
}

let layout = {};

function setup() {
  let cnv = createCanvas(1, 1);
  cnv.parent("sketch-container");
  resizeSketch();
}

function windowResized() {
  resizeSketch();
}

function resizeSketch() {
  let el = document.getElementById("sketch-container");
  if (!el) return;
  resizeCanvas(el.clientWidth, el.clientHeight);
}

function computeLayout() {
  let pad = constrain(width * 0.04, 12, 50);
  let finBarH = constrain(height * 0.085, 34, 52);
  let headerBottom = constrain(height * 0.2, 85, 130);
  let gutter = constrain(width * 0.018, 5, 28);
  let cardW = (width - pad * 2 - gutter * (cities.length - 1)) / cities.length;
  cardW = constrain(cardW, 68, 190);
  let totalW = cardW * cities.length + gutter * (cities.length - 1);
  let cardTop = headerBottom;
  let cardH = height - cardTop - finBarH - pad * 0.3;
  cardH = constrain(cardH, 160, height * 0.72);
  layout = {
    pad,
    finBarH,
    headerBottom,
    gutter,
    cardW,
    startX: (width - totalW) / 2,
    cardTop,
    cardH,
    scale: constrain(cardW / 160, 0.45, 1.15),
  };
}

function draw() {
  computeLayout();

  drawGradientBackground(color(10, 15, 30), color(25, 35, 60));
  drawClock();
  drawHeader();

  for (let i = 0; i < cities.length; i++) {
    if (weatherData[i] && weatherData[i].current_weather) {
      let data = weatherData[i].current_weather;
      let x = layout.startX + i * (layout.cardW + layout.gutter);
      drawCityCard(x, layout.cardTop, layout.cardW, layout.cardH, cities[i], data);
    }
  }

  drawFinanceBar();
}

// --- Nueva Función de Divisas (Sin Key) ---

function drawFinanceBar() {
  push();
  let hBar = layout.finBarH;
  let yPos = height - hBar;
  let pad = layout.pad;
  let s = layout.scale;

  fill(0, 180);
  noStroke();
  rect(0, yPos, width, hBar);
  stroke(100, 255, 210, 100);
  line(0, yPos, width, yPos);

  let rates =
    exchangeData && exchangeData.rates
      ? exchangeData.rates
      : { USD: 1.08, GBP: 0.85, JPY: 162.15, CHF: 0.96 };

  let items = [
    { label: "EUR / USD", val: rates.USD },
    { label: "EUR / GBP", val: rates.GBP },
    { label: "EUR / JPY", val: rates.JPY },
    { label: "EUR / CHF", val: rates.CHF },
  ];

  let slotW = (width - pad * 2) / items.length;
  textAlign(LEFT, CENTER);

  for (let i = 0; i < items.length; i++) {
    let x = pad + i * slotW;
    fill(100, 255, 210);
    textSize(11 * s);
    textStyle(BOLD);
    text(items[i].label, x, yPos + hBar / 2);
    fill(255);
    textSize(14 * s);
    textStyle(NORMAL);
    let displayVal = items[i].val ? items[i].val.toFixed(3) : "---";
    text(displayVal, x + 72 * s, yPos + hBar / 2);
  }

  if (width > 520) {
    textAlign(RIGHT, CENTER);
    fill(255, 80);
    textSize(9 * s);
    text("DATA SOURCE: OPEN.ER-API (NO-KEY MODE)", width - pad, yPos + hBar / 2);
  }
  pop();
}

// --- Funciones de Soporte ---

function drawClock() {
  push();
  let pad = layout.pad;
  let s = layout.scale;
  let timeStr = nf(hour(), 2) + ":" + nf(minute(), 2);
  let secStr = nf(second(), 2);
  textAlign(LEFT, TOP);
  fill(255);
  textSize(38 * s);
  textStyle(BOLD);
  text(timeStr, pad, pad * 0.6);
  let xOffset = textWidth(timeStr);
  fill(100, 255, 210);
  textSize(16 * s);
  text(secStr, pad + xOffset + 5, pad * 0.6 + 18 * s);
  pop();
}

function drawHeader() {
  push();
  let pad = layout.pad;
  let s = layout.scale;
  textAlign(LEFT, TOP);
  fill(255, 150);
  textSize(18 * s);
  textStyle(BOLD);
  text("EUROPE•WEATHER", pad, pad + 42 * s);
  fill(100, 255, 210, 200);
  textSize(10 * s);
  text("LIVE SATELLITE DATA", pad, pad + 62 * s);
  pop();
}

function drawCityCard(x, y, w, h, cityInfo, weather) {
  push();
  translate(x, y);
  let s = w / 160;
  let r = constrain(20 * s, 8, 20);
  noStroke();
  fill(255, 12);
  rect(0, 0, w, h, r);
  stroke(255, 15);
  noFill();
  rect(0, 0, w, h, r);
  drawMonumentSilhouette(w, h, cityInfo.icon);
  textAlign(CENTER);
  noStroke();
  fill(200, 220, 255);
  textSize(12 * s);
  textStyle(BOLD);
  text(cityInfo.name, w / 2, 22 * s);
  drawWeatherIcon(w / 2, h * 0.28, weather.weathercode, s);
  fill(255);
  textSize(44 * s);
  text(floor(weather.temperature) + "°", w / 2, h * 0.52);
  drawTempGauge(w / 2, h * 0.78, weather.temperature, 80 * s);
  pop();
}

function drawMonumentSilhouette(w, h, type) {
  push(); noStroke(); fill(100, 150, 255, 15); translate(w / 2, h - 20);
  if (type === "Eiffel") {
    rectMode(CENTER); rect(0, -10, 60, 5); rect(0, -40, 40, 5);
    quad(-30, 0, 30, 0, 5, -80, -5, -80); rect(0, -85, 2, 15);
  } else if (type === "BigBen") {
    rectMode(CENTER); rect(0, -40, 25, 80);
    triangle(-15, -80, 15, -80, 0, -110);
    fill(255, 200, 0, 30); ellipse(0, -70, 10);
  } else if (type === "Colosseum") {
    rectMode(CENTER); arc(0, 0, 70, 70, PI, TWO_PI);
    fill(10, 15, 30); arc(0, 0, 50, 55, PI, TWO_PI);
  } else if (type === "Brandenburg") {
    rectMode(CENTER); rect(0, -20, 70, 40);
    fill(10, 15, 30); rect(-20, -15, 10, 30); rect(0, -15, 10, 30); rect(22, -15, 10, 30);
    fill(100, 150, 255, 15); triangle(-10, -40, 10, -40, 0, -60);
  } else if (type === "Alcalá") {
    rectMode(CENTER); rect(0, -20, 75, 40);
    fill(10, 15, 30); arc(-22, -10, 15, 30, PI, TWO_PI); arc(0, -10, 18, 35, PI, TWO_PI); arc(22, -10, 15, 30, PI, TWO_PI);
  }
  pop();
}

function drawWeatherIcon(x, y, code, sc = 1) {
  push();
  translate(x, y);
  scale(sc);
  strokeWeight(2);
  noFill();
  if (code === 0) {
    stroke(255, 220, 100); ellipse(0, 0, 30);
    for (let a = 0; a < TWO_PI; a += PI / 4) {
      line(cos(a) * 20, sin(a) * 20, cos(a) * 28, sin(a) * 28);
    }
  } else if (code <= 3) {
    stroke(200); drawCloud(0, 5, 1);
    stroke(255, 220, 100); arc(-10, -10, 25, 25, PI + HALF_PI, TWO_PI + HALF_PI);
  } else if (code >= 51 && code <= 67) {
    stroke(100, 180, 255); drawCloud(0, -5, 1);
    line(-10, 15, -15, 30); line(0, 15, -5, 30); line(10, 15, 5, 30);
  } else {
    stroke(150); drawCloud(-5, 0, 1); drawCloud(10, 5, 0.8);
  }
  pop();
}

function drawCloud(dx, dy, sc) {
  push(); translate(dx, dy); scale(sc); noFill(); beginShape();
  arc(-15, 10, 20, 20, PI / 2, PI + HALF_PI); arc(0, 0, 25, 25, PI, TWO_PI);
  arc(15, 5, 20, 20, PI + HALF_PI, PI / 2); vertex(-15, 20); vertex(15, 20); endShape(CLOSE);
  pop();
}

function drawTempGauge(x, y, temp, size = 80) {
  push();
  translate(x, y);
  noFill();
  strokeWeight(max(4, size * 0.1));
  stroke(255, 20);
  ellipse(0, 0, size);
  let tempCol = lerpColor(color(0, 200, 255), color(255, 80, 80), map(temp, 0, 35, 0, 1));
  stroke(tempCol); strokeCap(ROUND);
  let angle = map(temp, -10, 40, 0, TWO_PI);
  drawingContext.shadowBlur = 15; drawingContext.shadowColor = tempCol;
  arc(0, 0, size, size, -HALF_PI, angle - HALF_PI);
  pop();
}

function drawGradientBackground(c1, c2) {
  noFill();
  for (let i = 0; i <= height; i++) {
    let inter = map(i, 0, height, 0, 1);
    let c = lerpColor(c1, c2, inter);
    stroke(c); line(0, i, width, i);
  }
}