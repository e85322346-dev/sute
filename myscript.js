var button = document.getElementById('myButton');
var modal = document.getElementById('myModal');
var close = document.getElementById('myClose');
var content = document.getElementById('myContent');
var menuTrigger = document.getElementById('menuTrigger');
var headerMenu = document.getElementById('headerMenu');

menuTrigger.onclick = function() {
    $("#headerMenu").slideToggle(500);
}

$("#headerMenu a").click(function() {
    if (headerMenu.style.display === "block") {
        $("#headerMenu").slideUp(500);
}}); 

function opacity1() {
    content.style.opacity = "1";
}

button.onclick = function() {
    fireworksFromButton(button);   // <-- салют из кнопки
    modal.style.display = "block";
    setTimeout(opacity1, 100);
}

function none() {
    modal.style.display = "none";
}

close.onclick = function() {
    content.style.opacity = "0";
    setTimeout(none, 1000);
}

// ===== САЛЮТ ПРИ КЛИКЕ НА КНОПКУ =====
function fireworksFromButton(btn) {
    // координаты центра кнопки в окне
    var rect = btn.getBoundingClientRect();
    var originX = rect.left + rect.width / 2;
    var originY = rect.top + rect.height / 2;

    // создаём canvas поверх всего
    var canvas = document.createElement('canvas');
    canvas.style.cssText =
        'position:fixed;left:0;top:0;width:100%;height:100%;' +
        'pointer-events:none;z-index:9999;';
    document.body.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    var particles = [];
    var colors = ['#34547A', '#FF5E5B', '#FFD166', '#06D6A0', '#118AB2', '#EF476F', '#FFFFFF'];
    var gravity = 0.06;
    var startTime = performance.now();

    // запуск одного «залпа» из точки
    function burst(x, y, count, power) {
        for (var i = 0; i < count; i++) {
            var angle = Math.random() * Math.PI * 2;
            var speed = Math.random() * power + 1;
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: 0.008 + Math.random() * 0.012,
                size: 1.5 + Math.random() * 2.5,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    // первый залп прямо из кнопки
    burst(originX, originY, 90, 7);

    // ещё несколько залпов в воздухе с задержкой
    var extra = [
        { delay: 300, x: originX + (Math.random() - 0.5) * 180, y: originY - 140 },
        { delay: 600, x: originX + (Math.random() - 0.5) * 260, y: originY - 220 },
        { delay: 900, x: originX + (Math.random() - 0.5) * 320, y: originY - 300 },
        { delay: 1250, x: originX + (Math.random() - 0.5) * 220, y: originY - 180 }
    ];
    extra.forEach(function (b) {
        setTimeout(function () {
            burst(b.x, b.y, 70, 6);
        }, b.delay);
    });

    function frame(now) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (var i = particles.length - 1; i >= 0; i--) {
            var p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += gravity;
            p.vx *= 0.985;
            p.vy *= 0.985;
            p.life -= p.decay;

            if (p.life <= 0) {
                particles.splice(i, 1);
                continue;
            }

            // свечение
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';

        // останавливаем через 2.6 сек после старта
        if (now - startTime < 2600) {
            requestAnimationFrame(frame);
        } else {
            window.removeEventListener('resize', resize);
            canvas.remove();
        }
    }
    requestAnimationFrame(frame);
}


// ===== КЛИК ПО НЕВИДИМОЙ КНОПКЕ НАД "КОНТАКТЫ" =====
(function () {
    var contactLink = document.querySelector('.menu_item[href="#footer"]');
    if (!contactLink) return;

    // создаём оверлей один раз
    var overlay = document.createElement('div');
    overlay.className = 'backrooms-overlay';
    var img = document.createElement('img');
    img.src = 'backrooms.jpg';      // <-- имя твоей картинки
    img.alt = 'Backrooms';
    overlay.appendChild(img);
    document.body.appendChild(overlay);

    function openOverlay(e) {
        e.preventDefault();         // не прыгаем к #footer
        overlay.classList.add('is-open');
        requestAnimationFrame(function () {
            overlay.classList.add('is-visible');
        });
    }

    function closeOverlay() {
        overlay.classList.remove('is-visible');
        setTimeout(function () {
            overlay.classList.remove('is-open');
        }, 400);
    }

    // клик по невидимой зоне (::before) тоже всплывает на сам <a>
    contactLink.addEventListener('click', function (e) {
        // определяем, был ли клик именно по зоне НАД ссылкой
        var rect = contactLink.getBoundingClientRect();
        var clickedAbove = e.clientY < rect.top;

        if (clickedAbove) {
            openOverlay(e);
        }
    });

    // закрытие по клику на оверлей и по Esc
    overlay.addEventListener('click', closeOverlay);
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
            closeOverlay();
        }
    });
})();

