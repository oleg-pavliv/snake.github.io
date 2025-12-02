//snake1.shape = [[2,1],[1,1],[1,2],[0,2],[0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[6,2],[6,4]]; //1
//snake1.shape = [[2,0],[1,0],[1,1],[0,1],[0,2],[0,3],[0,4],[1,4],[2,4],[2,3],[3,3],[3,2],[4,2],[4,1],[5,1],[5,0],[6,0],[6,1],[6,2],[6,3],[6,4]];//2
//snake1.shape = [[1,0],[0,1],[0,2],[0,3],[1,4],[2,4],[3,4],[3,3],[3,2],[4,4],[5,4],[6,3],[6,2],[6,1],[5,0]]; 3
//snake1.shape = [[1,1],[0,2],[0,3],[1,4],[2,4],[3,3],[3,2],[4,4],[5,4],[6,3],[6,2],[5,1]];//3

//snake1.shape = [[1,6],[2,5],[9,6],[8,6],[7,6],[6,6],[5,6],[3,4],[4,3],[5,2],[6,2],[6,3],[6,4],[6,5]]; //4
//snake1.shape = [[2,5],[6,5],[8,5],[7,5],[6,5],[6,6],[5,5],[3,4],[4,3],[5,2],[6,1],[6,2],[6,3],[6,4],[9,5]];//4
//snake1.shape = [[1,5],[1,4],[1,3],[1,2],[1,1],[2,1],[3,1],[4,1],[4,2],[4,3],[4,4],[5,5],[6,5],[7,5],[8,4],[8,3],[8,2],[7,1]];//5

//TODO instruction clavier

var WEST=1, EAST=2, NORTH=3, SOUTH=4;
var brdWidth =14, brdHeight = 11;

function Snake(){
    this.shape = [];
    this.direction = EAST;
    this.digesting = false;
    this.dead = false;
    
    this.setSpecies = function setSpecies(species){
        this.species = species;
        this.head_style = "head-cell" + species;
        this.body_style = "snake-cell" + species;
        log("setSpecies " + species + " " + this.toString());
    };
    
    this.toString = function toString(){
        return "snake species:" + this.species + ", shape:" + this.shape + ", direction:" + this.direction;
    };
    
    this.kill = function kill(){
        this.digesting = false;
        this.dead = true;

        checkFinishGame();
        transmitManualControl(this);
        setTimeout(removeKilledSnake, 5000, getSnakeIndex(this));
    };
}


var snakeA = new Snake();
snakeA.shape = [[0,2],[0,1],[0,0]];
snakeA.direction = EAST;

var snakeB = new Snake();
snakeB.shape = [[0,brdWidth-3],[0,brdWidth-2],[0,brdWidth-1]];
snakeB.direction = WEST;

var snakeC = new Snake();
snakeC.shape = [[brdHeight-1,2],[brdHeight-1,1],[brdHeight-1,0]];
snakeC.direction = EAST;

var snakeD = new Snake();
snakeD.shape = [[brdHeight-1,brdWidth-3],[brdHeight-1,brdWidth-2],[brdHeight-1,brdWidth-1]];
snakeD.direction = WEST;

var snakes = [snakeA,snakeB,snakeC,snakeD];

var board;

var worm = new Object();
worm.shape = [];

var gameFinished = false, gameIsOnPause = true;

var numberOfPlayers = 1;


function removeKilledSnake(idx){
    var snake = snakes[idx];
    drawSnake(snake, snake.shape);
    //redrawAll();
    snake.shape = [];
}
        
function getSnakeIndex(snake){
    for(var i = 0; i < snakes.length; ++i){
        if(snake == snakes[i]){
            return i;
        }
    }
    return -1;
}

function log(text){
//    console.log(text);
}

function redrawAll(){
    for(var j = 0; j < brdHeight; ++j) {
        for(var i = 0; i < brdWidth; ++i) {
            board.rows[j].cells[i].className = "empty-cell";
        }
    }
    for (var k = 0; k < snakes.length; ++k){    
        drawSnake(snakes[k], []);
    }
}

function drawSnake(snake, tails) {
    if(snake.shape.length > 0){
        for(var i=0; i < snake.shape.length; ++i) {
            var point = snake.shape[i];
            var className = snake.body_style;
            if(snake.digesting) className += "-dig";
            if(snake.dead) className += "-dead";
            board.rows[point[0]].cells[point[1]].className = className;
        }
        var h = head(snake);
        var headClassName = snake.head_style;
        if(snake.dead) headClassName += "-dead";
        if(getSnakeIndex(snake) < numberOfPlayers) headClassName += "-man";
        board.rows[h[0]].cells[h[1]].className = headClassName;

        for(var j = 0;j < tails.length;++j){
            board.rows[tails[j][0]].cells[tails[j][1]].className = "empty-cell";
        }

    }
}

function drawWorm() {
    for(var i=0; i < worm.shape.length; ++i) {
        var w0 = worm.shape[i];
        board.rows[w0[0]].cells[w0[1]].className="worm-cell";
    }
}



function drawBoard() {
    var htmBoard = "<table id=\"brd\" border=2 background='board.jpg' cellpadding=0 cellspacing=0>";
    for(var j = 0; j < brdHeight; ++j) {
        htmBoard += "<tr height=50>";
        for(var i = 0; i < brdWidth; ++i) {
            htmBoard += "<td width=50></td>";
        }
        htmBoard += "</tr>";
    }
    htmBoard += "</table>";
    document.getElementById("ins").innerHTML = htmBoard;

    board = document.getElementById("brd");
    for (var i =0; i < snakes.length; ++i){
        drawSnake(snakes[i],[]);
    }
    drawWorm();
}

function random(a,b) {
    return Math.floor(Math.random()*(b-a+1)) + a;
}


function existFreePlace(){
    var totalLength = 0;
    for(var j = 0; j < snakes.length; ++j){
        totalLength += snakes[j].shape.length;
    }
    return brdHeight * brdWidth - (worm.shape.length + totalLength) > 0;
}

function createWorm(point){
    if(gameIsOnPause){
        return;
    }
    log("createWorm " + point);
    worm.shape.unshift(point);
}

function numToPoint(num){
    num = num % (brdHeight * brdWidth);
    return [Math.floor(num/brdWidth), num%brdWidth];
}



function findFreePlaceForWorm(){
    if(existFreePlace()){
        for (var num = random(0, brdHeight * brdWidth-1); num < 2 * brdHeight * brdWidth; ++num){
            var occupiedS = false;
            var point = numToPoint(num);
            for(var j = 0; !occupiedS && j < snakes.length; ++j){
                occupiedS = isPointOnSnake(snakes[j], point);
                var occupiedW = false;
                for(var i = 0; !occupiedW && i < worm.shape.length; ++i){
                    occupiedW = equalsPoints(point, worm.shape[i]);
                }
            
            }
            if(!occupiedS && !occupiedW){
                createWorm(point);
                drawWorm();
                return;    
            }
        }
    }
    else{ //les serpents prennent tout le tableau
        gameIsFinished(null);
    }
}

function gameIsFinished(species){
    gameFinished = true; // pour ne plus pouvoir avancer les serpents
    drawWorm();
    for (var i = 0; i < snakes.length; ++i){
        drawSnake(snakes[i],[]);
    }
    clearInterval(snakeManualMoveInterval);
    clearInterval(snakeAutoMoveInterval);
    clearInterval(wormCreateInterval);    
    var img = "<img src=\"big-head" + species + ".gif\">";
    document.getElementById("winner-image").innerHTML = img;
}

function equalsPoints(p1,p2){
    return p1[0] == p2[0] && p1[1] == p2[1];
}


function checkWorm(snake) {
    if (worm.shape.length != 0) {
        var h = snake.shape[0];
        for (var i = 0; i < worm.shape.length; ++i){        
            var w0 = worm.shape[i];
            if (equalsPoints(h, w0)) {
                worm.shape.splice(i,1);
                return 1;
            }
        }
    }
    return 0;
}

function isInsideBoard(point) {
    return point[0] >= 0 && point[1] >= 0 && point[0] < brdHeight && point[1] < brdWidth;
}

function isPointOnSnake(snake, point) {
    for (var j = 0; j < snake.shape.length; ++j){
        if (equalsPoints(point, snake.shape[j])) {
            return true;
        }
    }
    return false;
}


function eatTheTail(newHead, snake){ // snake est le serpent qui va peut-etre manger la queue d un autre serpent
    for(var j = 0; j < snakes.length; ++j) {
        if (snakes[j].shape.length > 0 && equalsPoints(newHead, tail(snakes[j])) && snakes[j] != snake){
            log("le serpent " + snake.toString() + " a mange la queue du serpent " + snakes[j].toString());
            snakes[j].shape.pop();
            if (snakes[j].shape.length == 0){
                snakes[j].kill();
                log("le serpent " + snake.toString() + " a mange le serpent " + snakes[j].toString());
             }
            snake.digesting = true;
            setTimeout(stopDigesting, 1000, snake);
            return;
        }
    }
}


function stopDigesting(snake){
    snake.digesting = false;
    drawSnake(snake,[]);
}
    

function voisin(point, where){
    switch (where){
        case WEST: return [point[0], point[1]-1]; 
        case EAST: return [point[0], point[1]+1];
        case NORTH: return [point[0]-1, point[1]];
        case SOUTH: return [point[0]+1, point[1]];
    }
    return null;
}


function isValidMove(snake, point){
    var result = isInsideBoard(point);
    for (var i = 0; result && i < snakes.length; ++i){
        result = !isPointOnSnake(snakes[i], point) || (snakes[i] != snake && equalsPoints(point, tail(snakes[i])));
    }
    return result;
}

function canMove(snake) { // verifier si le tour est possible. Il est impossible de bouger quand le serpent est coinc�.
    var h = snake.shape[0];
    var points = [voisin(h,WEST), voisin(h,EAST), voisin(h,NORTH), voisin(h,SOUTH)];
    for (var j = 0; j < 4; ++j) { 
        if (isValidMove(snake, points[j])) { //verifier si l un des 4 poits autour de la tete est libre
            return true;
        }
    }
    return false;
}



function onKeyPress(event){
    if (event.key === 'p' || event.key === 'P'){
        pause();
    }
    if (gameFinished || gameIsOnPause){
        return;
    }
    if(numberOfPlayers > 0){
        var move = true;
        switch(event.key) {
            case 'ArrowUp': snakes[0].direction = NORTH; break;
            case 'ArrowDown': snakes[0].direction = SOUTH; break;
            case 'ArrowLeft': snakes[0].direction = WEST; break;
            case 'ArrowRight': snakes[0].direction = EAST; break;
            default : move = false;
        }
        if(move){
            moveSnake(snakes[0]);
        }
    }
    if(numberOfPlayers > 1) {
        var move = true;
        switch(event.key){
            case 'w': case 'W': snakes[1].direction = NORTH; break;
            case 's': case 'S': snakes[1].direction = SOUTH; break;
            case 'a': case 'A': snakes[1].direction = WEST; break;
            case 'd': case 'D': snakes[1].direction = EAST; break;
            default : move = false;
        }
        if (move){
            moveSnake(snakes[1]);
        }
    }
    if(numberOfPlayers > 2){
        var move = true;
        switch(event.key) {
            case 'Home': snakes[2].direction = NORTH; break;
            case 'End': snakes[2].direction = SOUTH; break;
            case 'Delete': snakes[2].direction = WEST; break;
            case 'PageDown': snakes[2].direction = EAST; break;
            default : move = false;
        }
        if(move){
            moveSnake(snakes[2]);
        }
    }
}

function moveSnake(snake) {
    if (snake.dead || snake.digesting || gameIsOnPause){
        return;
    }
    var newHead = voisin(head(snake), snake.direction);  //calculer la nouvelle tete
    eatTheTail(newHead, snake);
    var tail = [];    
    if(isValidMove(snake, newHead) ){
        snake.shape.unshift(newHead);    
        if (checkWorm(snake) == 0){ //le worm n est pas mange
            tail = [snake.shape.pop()];
        }
        drawSnake(snake, tail); //redessiner
    }    
    if (!canMove(snake)){
        snake.kill();
        drawSnake(snake,tail);
    }
    if (snake.shape.length > 7){
        giveBirth(snake);
    }
}


function giveBirth(parent){
    var tails = [];
    var child = new Snake();
    child.setSpecies(parent.species);
    child.shape = [tail(parent)];
    snakes.push(child);
    log("le serpent est ne. " + child.toString());
    for(var i = 0;i < 3; ++i){
        tails.push(parent.shape.pop());
    }
    drawSnake(parent,tails);
    drawSnake(child,[]);
}


function checkFinishGame(){
    var speciesOfWinnerSnake = null;
    for (var i =0;i<snakes.length;++i){
        if(!snakes[i].dead){
            if (speciesOfWinnerSnake == null){
                speciesOfWinnerSnake = snakes[i].species;
            }
            else{
                if(snakes[i].species != speciesOfWinnerSnake){
                    return;
                }
            }
        }
    }
    gameIsFinished(speciesOfWinnerSnake);    
}

function head(snake){
    return (snake.shape.length > 0)? snake.shape[0] : null;
}

function tail(snake){
    return (snake.shape.length > 0)? snake.shape[snake.shape.length-1] : null;
}

function distance(p1,p2) {
    return Math.abs(p1[0]-p2[0]) + Math.abs(p1[1]-p2[1]);
}

function directionToPoint(from,to){
    var result = [];
    if (from[0] < to[0]){
        result.push(SOUTH);
    }
    if (from[0] > to[0]){
        result.push(NORTH);
    }
    if (from[1] < to[1]){
        result.push(EAST);
    }
    if (from[1] > to[1]){
        result.push(WEST);
    }
    return (random(0,1) == 0 || result.length == 1)? result : [result[1], result[0]] ;
}

function directionToNearestPoint(from, points){
    var minDistance = brdHeight * brdWidth;
    var nearest = null;
    for (var j = 0; j < points.length; ++j){
        if(distance(from,points[j]) < minDistance){
            minDistance = distance(from,points[j]);
            nearest = points[j];
        }
    }
    return (nearest == null)? [NORTH,SOUTH,WEST,EAST][random(0,3)] : directionToPoint(from,nearest);
}

function transmitManualControl(snake){
    var i = getSnakeIndex(snake);
    if(i >= numberOfPlayers){
        return;
    }
    for(var j = numberOfPlayers; j < snakes.length; ++j){
        if(!snakes[j].dead && snakes[j].species == snake.species){
            log("transmitManualControl " + i + " " + j);
            snakes.splice(i,1, snakes[j]);
            snakes.splice(j,1, snake);
            return;
        }
    }
}

 
function catchTailOrWorm(snake){
    var h = head(snake);
    if(h == null || snake.dead || gameIsOnPause){
        return;
    }
    var dir =[];
    var i, catchWorm = (snake.shape.length < 3);
    if(!catchWorm){
        for(i = getSnakeIndex(snake) + 1;i < snakes.length; ++i){
            if(snakes[i].species == snake.species && !snakes[i].dead){
                break;
            }
        }
        catchWorm = (i == snakes.length); 
    }
    // on calcule "dir"
    if (catchWorm){
        dir = directionToNearestPoint(h, worm.shape);
        log("le serpent " + snake.toString() + " a trouve la direction pour le ver-de-terre le plus proche " + dir);
    }
    else{
        var shapeOfTails = [];
            for(var i = 0; i < snakes.length; ++i){
                if(snakes[i].species != snake.species && tail(snakes[i]) != null && !snakes[i].dead){
                    shapeOfTails.push(tail(snakes[i])); 
                }
            }
            dir = directionToNearestPoint(h, shapeOfTails);
            log("le serpent " + snake.toString() + " a trouve la direction pour le serpent le plus proche " + dir);
    }
    // on regarde si le 1er element de "dir" est possible comme direction, apres le 2eme 
    if (dir.length > 0 && isValidMove(snake, voisin(h,dir[0]))){
        snake.direction = dir[0];
    }
    else if (dir.length > 1 && isValidMove(snake, voisin(h,dir[1]))){
        snake.direction = dir[1];
    }
    else{
        snake.direction = [NORTH,SOUTH,WEST,EAST][random(0,3)];
    }
    log("la prochaine direction " + snake.direction);
    moveSnake(snake);
}


function moveManualSnakes(){
    for(var i=0; i < numberOfPlayers; ++i){
        moveSnake(snakes[i]);
    }
}


function moveAutoSnakes(){
    for(var i = numberOfPlayers; i < snakes.length; ++i){
        catchTailOrWorm(snakes[i]);
    }
}


var snakeManualMoveInterval, snakeAutoMoveInterval, wormCreateInterval;

function startGame(speed){
    snakeManualMoveInterval=setInterval(moveManualSnakes, 500);
    snakeAutoMoveInterval=setInterval(moveAutoSnakes, speed);    
    wormCreateInterval=setInterval(findFreePlaceForWorm, 2000);
}

  
function pause(){
    gameIsOnPause = !gameIsOnPause;
} 


function showElem(elemId, show) {
	document.getElementById(elemId).style.display = show? "" : "none";
//	document.getElementById(elemId).className = show? "visible" : "hidden";
}


function choosePlayersNumber(num){
    numberOfPlayers = num;
    showElem("tblChooseNumber", false);
    showElem("tblChooseAvatar", true);
} 

function hideTables(){
    showElem("tblChooseAvatar", false);
    showElem("tblChooseLevel", false);
    showElem("tblGame", false);
}

/*
function removeElem (list, elem){
    for(var i = list.length - 1; i >= 0 ; --i){
        if(list[i] == elem){
            list.splice(i, 1);
        }
    }
}
*/

var allSpecies = [1,2,3,4,5,6];
var currentAvatar = 0;

function chooseAvatar(species){
    snakes[currentAvatar].setSpecies(species);
    ++currentAvatar;
    allSpecies = allSpecies.filter(function(elem,idx,array){return elem != species;});
//    removeElem (allSpecies, species);
    log("allSpecies " + allSpecies);
    log("le j " + currentAvatar + " a choisi son avatar. C est le " + species);
    document.getElementById("avatar" + species).innerHTML = "";
    document.getElementById("avatar" + species).onclick = "";
    document.getElementById("avatarNum").innerHTML = "" + (currentAvatar + 1);
    if(currentAvatar == numberOfPlayers){
        for(var j = numberOfPlayers; j < 4; ++j){
            var randomSpecies = allSpecies[random(0, allSpecies.length - 1)];
            snakes[j].setSpecies(randomSpecies);
            allSpecies = allSpecies.filter(function(elem,idx,array){return elem != randomSpecies;});
//            removeElem (allSpecies, randomSpecies);
        }
        showElem("tblChooseAvatar", false);
        showElem("tblChooseLevel", true);
    }

}


function chooseLevel (speed){
    showElem("tblGame", true);
    showElem("tblChooseLevel", false);
    gameIsOnPause = false;
    drawBoard();
    startGame(speed);
}
