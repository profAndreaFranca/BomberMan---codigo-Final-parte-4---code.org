var jogador;
var paredes = createGroup();
var caixas = createGroup();
var bombas = createGroup();
var fogos = createGroup();
var pontos = 0;
var tempoParaNovaBomba = 0;
var inimigos = createGroup();
var vidas = 3;
var protecaoDano = 0;

var velocidadeJogador = 2.5;
var inicioJogadorX = 37.5;
var inicioJogadorY = 62.5;

criarCenario();
criarJogador();
criarInimigos();

function draw() {
  background("green");

  if (vidas > 0) {
    if (protecaoDano > 0) {
      protecaoDano = protecaoDano - 1;
    }

    atualizarFogos();
    atualizarBombas();
    controlarJogador();
    moverInimigos();
    verificarDanos();
  }

  drawSprites();
  desenharPlacar();
}

function criarJogador() {
  jogador = createSprite(
    inicioJogadorX,
    inicioJogadorY,
    25,
    25
  );

  jogador.setAnimation("bomberman-frente");
  jogador.scale = 0.2;
}

function controlarJogador() {
  jogador.velocityX = 0;
  jogador.velocityY = 0;

  if (keyDown("left")) {
    jogador.velocityX = -velocidadeJogador;
    jogador.setAnimation("bomberman-esquerda");
  }

  if (keyDown("right")) {
    jogador.velocityX = velocidadeJogador;
    jogador.setAnimation("bomberman-direita");
  }

  if (keyDown("up")) {
    jogador.velocityY = -velocidadeJogador;
    jogador.setAnimation("bomberman-costas");
  }

  if (keyDown("down")) {
    jogador.velocityY = velocidadeJogador;
    jogador.setAnimation("bomberman-frente");
  }

  jogador.collide(paredes);
  jogador.collide(caixas);
  
  controlarBombaDoJogador();
}

function adicionarParede(x, y) {
  var parede = createSprite(x, y, 25, 25);
  parede.setAnimation("wall");
  parede.scale = 0.25;
  paredes.add(parede);
}

function adicionarCaixa(x, y) {
  var caixa = createSprite(x, y, 25, 25);
  caixa.setAnimation("box");
  caixa.scale = 0.25;
  caixas.add(caixa);
}

function criarCenario() {
  for (var x = 12.5; x <= 387.5; x = x + 25) {
    adicionarParede(x, 37.5);
    adicionarParede(x, 387.5);
  }

  for (var y = 62.5; y <= 362.5; y = y + 25) {
    adicionarParede(12.5, y);
    adicionarParede(387.5, y);
  }

  for (var y = 87.5; y <= 337.5; y = y + 50) {
    for (var x = 62.5; x <= 337.5; x = x + 50) {
      adicionarParede(x, y);
    }
  }

  criarCaixas();
}

function criarCaixas() {
  adicionarCaixa(112.5, 62.5);
  adicionarCaixa(37.5, 137.5);
  adicionarCaixa(137.5, 112.5);
  adicionarCaixa(237.5, 212.5);
  adicionarCaixa(337.5, 312.5);
}

function controlarBombaDoJogador() {
  var apertouEspaco = keyWentDown("space");

  if (tempoParaNovaBomba > 0) {
    tempoParaNovaBomba = tempoParaNovaBomba - 1;
  }

  if (apertouEspaco && tempoParaNovaBomba == 0) {
    if (criarBomba()) {
      tempoParaNovaBomba = 25;
    }
  }
}

function alinharNaGrade(valor) {
  var celula = Math.round((valor - 12.5) / 25);
  return 12.5 + celula * 25;
}

function criarBomba() {
  return criarBombaPara(jogador.x, jogador.y, "jogador", 60);
}

function criarBombaPara(x, y, dono, tempo) {
  var bx = alinharNaGrade(x);
  var by = alinharNaGrade(y);

  for (var i = 0; i < bombas.length; i++) {
    if (bombas[i].x == bx && bombas[i].y == by) {
      return false;
    }
  }

  var bomba = createSprite(bx, by, 22, 22);
  bomba.setAnimation("bomb");
  bomba.scale = 0.3;
  bomba.tempo = tempo;
  bomba.dono = dono;
  bombas.add(bomba);

  return true;
}

function atualizarBombas() {
  for (var i = bombas.length - 1; i >= 0; i--) {
    var bomba = bombas[i];
    bomba.tempo = bomba.tempo - 1;

    if (bomba.tempo <= 0) {
      explodirBomba(bomba);
    }
  }
}

function desenharPlacar() {
  fill("white");
  textSize(16);
  textAlign(LEFT);

  text("Pontos: " + pontos, 12, 18);
  text("Vidas: " + vidas, 300, 18);
}

function explodirBomba(bomba) {
  var x = bomba.x;
  var y = bomba.y;
  var dono = bomba.dono;

  criarFogo(x, y, dono, "chama0");
  criarFogoDirecao(x, y, 25, 0, dono);
  criarFogoDirecao(x, y, -25, 0, dono);
  criarFogoDirecao(x, y, 0, 25, dono);
  criarFogoDirecao(x, y, 0, -25, dono);

  bomba.remove();
}

function criarFogoDirecao(x, y, dx, dy, dono) {
  var novoX = x + dx;
  var novoY = y + dy;

  if (temParedeEm(novoX, novoY)) {
    return;
  }

  var animacao = "chama1";

  if (dy != 0) {
    animacao = "chama2";
  }

  criarFogo(novoX, novoY, dono, animacao);
  destruirCaixaEm(novoX, novoY);
}

function criarFogo(x, y, dono, animacao) {
  var fogo = createSprite(x, y, 24, 24);
  fogo.setAnimation(animacao);
  fogo.scale = 0.3;
  fogo.tempo = 18;
  fogo.dono = dono;
  fogos.add(fogo);
}

function temParedeEm(x, y) {
  for (var i = 0; i < paredes.length; i++) {
    if (paredes[i].x == x && paredes[i].y == y) {
      return true;
    }
  }

  return false;
}

function destruirCaixaEm(x, y) {
  for (var i = caixas.length - 1; i >= 0; i--) {
    if (caixas[i].x == x && caixas[i].y == y) {
      caixas[i].remove();
      pontos = pontos + 5;
      return;
    }
  }
}

function atualizarFogos() {
  for (var i = fogos.length - 1; i >= 0; i--) {
    var fogo = fogos[i];
    fogo.tempo = fogo.tempo - 1;

    if (fogo.tempo <= 0) {
      fogo.remove();
    }
  }
}

function criarInimigos() {
  adicionarInimigo(337.5, 62.5, "inimigo1");
  adicionarInimigo(337.5, 337.5, "inimigo2");
  adicionarInimigo(37.5, 337.5, "inimigo3");
}

function adicionarInimigo(x, y, animacao) {
  var inimigo = createSprite(x, y, 24, 24);

  inimigo.setAnimation(animacao);
  inimigo.scale = 0.2;

  inimigo.velocidade = 1;
  inimigo.velocityX = 0;
  inimigo.velocityY = 0;

  escolherNovaDirecao(inimigo);
  inimigos.add(inimigo);
}

function escolherNovaDirecao(inimigo) {
  var direcao = randomNumber(1, 4);
  var velocidade = inimigo.velocidade;

  inimigo.velocityX = 0;
  inimigo.velocityY = 0;

  if (direcao == 1) {
    inimigo.velocityX = velocidade;
  } else if (direcao == 2) {
    inimigo.velocityX = -velocidade;
  } else if (direcao == 3) {
    inimigo.velocityY = velocidade;
  } else {
    inimigo.velocityY = -velocidade;
  }

  inimigo.tempoDirecao = randomNumber(20, 50);
}

function moverInimigos() {
  for (var i = 0; i < inimigos.length; i++) {
    var inimigo = inimigos[i];

    inimigo.collide(paredes);
    inimigo.collide(caixas);

    inimigo.tempoDirecao = inimigo.tempoDirecao - 1;

    if (inimigo.tempoDirecao <= 0 ||
        (inimigo.velocityX == 0 && inimigo.velocityY == 0)) {
      escolherNovaDirecao(inimigo);
    }
  }
}

function verificarDanos() {
  for (var i = inimigos.length - 1; i >= 0; i--) {
    var inimigo = inimigos[i];

    for (var j = 0; j < fogos.length; j++) {
      var fogo = fogos[j];

      if (fogo.dono == "jogador" && inimigo.isTouching(fogo)) {
        inimigo.remove();
        pontos = pontos + 20;
        break;
      }
    }
  }

  if (protecaoDano == 0 &&
      (jogador.isTouching(fogos) || jogador.isTouching(inimigos))) {
    perderVida();
  }
}

function perderVida() {
  vidas = vidas - 1;

  jogador.x = inicioJogadorX;
  jogador.y = inicioJogadorY;

  jogador.velocityX = 0;
  jogador.velocityY = 0;

  protecaoDano = 45;

  if (vidas <= 0) {
    pararJogo();
  }
}

function pararJogo() {
  jogador.velocityX = 0;
  jogador.velocityY = 0;

  for (var i = 0; i < inimigos.length; i++) {
    inimigos[i].velocityX = 0;
    inimigos[i].velocityY = 0;
  }
}
