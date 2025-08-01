const mat4 = glMatrix.mat4;
const vec3 = glMatrix.vec3;

function loadTexture(gl, url) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);

    // Placeholder pixel
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0,
                  gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));

    const image = new Image();
    image.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); // Flip image vertically
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

        gl.generateMipmap(gl.TEXTURE_2D);
    };
    image.src = url;

    return texture;
}

class Solar {
    constructor(gl, shaderProgram, canvas) {
        this.gl = gl;
        this.shaderProgram = shaderProgram;
        this.canvas = canvas;
        this.playing = true;
        this.lastTime = 0;
        this.viewMode = 0;


        this.ship = new Ship(gl, shaderProgram);
        this.ship.position = vec3.fromValues(0, 0, 50);

        const textures = {
            mercury: loadTexture(gl, "textures/mercury.png"),
            venus: loadTexture(gl, "textures/venus.png"),
            earth: loadTexture(gl, "textures/earth.png"),
            moon: loadTexture(gl, "textures/moon.png"),
            mars: loadTexture(gl, "textures/mars.png"),
            jupiter: loadTexture(gl, "textures/jupiter.png"),
            saturn: loadTexture(gl, "textures/saturn.png"),
            uranus: loadTexture(gl, "textures/uranus.png"),
            neptune: loadTexture(gl, "textures/neptune.png"),
            sun: loadTexture(gl, "textures/sun.png")
        };

        const mercury = new Planet(gl, shaderProgram, { scale: 1, dayPeriod: 10, yearPeriod: 100, orbitDist: 5, axisTilt: 0, orbitTilt: 7, texture: textures.mercury});
        const mercuryOrbit = new Ring(gl, shaderProgram, 4.9, 5.0);
        mercury.attachOrbitRing(mercuryOrbit);

        const venus   = new Planet(gl, shaderProgram, { scale: 2, dayPeriod: 1, yearPeriod: 50, orbitDist: 10, axisTilt: 2, orbitTilt: 7, texture: textures.venus });
        const venusOrbit = new Ring(gl, shaderProgram, 9.9, 10.0);
        venus.attachOrbitRing(venusOrbit);

        const earthMoon = new Planet(gl, shaderProgram, { scale: 0.5, dayPeriod: 100, yearPeriod: 100, orbitDist: 2, axisTilt: 7, orbitTilt: 80, texture: textures.moon });
        const earth     = new Planet(gl, shaderProgram, { scale: 2, dayPeriod: 200, yearPeriod: 15, orbitDist: 15, axisTilt: 24, orbitTilt: 7, texture: textures.earth });
        earth.attachMoon(earthMoon);
        const earthOrbit = new Ring(gl, shaderProgram, 14.9, 15.0);
        earth.attachOrbitRing(earthOrbit);

        const mars = new Planet(gl, shaderProgram, { scale: 2, dayPeriod: 210, yearPeriod: 50, orbitDist: 20, axisTilt: 25, orbitTilt: 7, texture: textures.mars });
        const marsOrbit = new Ring(gl, shaderProgram, 19.9, 20.0);
        mars.attachOrbitRing(marsOrbit);

        const jupiterIo       = new Planet(gl, shaderProgram, { scale: 0.25, dayPeriod: 100, yearPeriod: 75, orbitDist: 2.5, axisTilt: 0, orbitTilt: 40 });
        const jupiterEuropa   = new Planet(gl, shaderProgram, { scale: 0.5, dayPeriod: 100, yearPeriod: 100, orbitDist: 2, axisTilt: 0, orbitTilt: 10 });
        const jupiterGanymede = new Planet(gl, shaderProgram, { scale: 0.75, dayPeriod: 100, yearPeriod: 125, orbitDist: 3, axisTilt: 0, orbitTilt: 90 });
        const jupiter         = new Planet(gl, shaderProgram, { scale: 4, dayPeriod: 500, yearPeriod: 5, orbitDist: 30, axisTilt: 3, orbitTilt: 7, texture: textures.jupiter });
        jupiter.attachMoon(jupiterIo);
        jupiter.attachMoon(jupiterEuropa);
        jupiter.attachMoon(jupiterGanymede);
        const jupiterOrbit = new Ring(gl, shaderProgram, 29.9, 30.0);
        jupiter.attachOrbitRing(jupiterOrbit);

        const saturn = new Planet(gl, shaderProgram, { scale: 4, dayPeriod: 110, yearPeriod: 6, orbitDist: 40, axisTilt: 27, orbitTilt: 7, texture: textures.saturn });
        const saturnRing = new Ring(gl, shaderProgram, 4.5, 6.0); // inner/outer radius
        saturn.attachRing(saturnRing);
        const saturnOrbit = new Ring(gl, shaderProgram, 39.9, 40.0);
        saturn.attachOrbitRing(saturnOrbit);

        const uranus = new Planet(gl, shaderProgram, { scale: 3, dayPeriod: 250, yearPeriod: 2, orbitDist: 50, axisTilt: 82, orbitTilt: 7, texture: textures.uranus });
        const uranusOrbit = new Ring(gl, shaderProgram, 49.9, 50.0);
        uranus.attachOrbitRing(uranusOrbit);

        const neptune = new Planet(gl, shaderProgram, { scale: 3, dayPeriod: 260, yearPeriod: 1, orbitDist: 60, axisTilt: 28, orbitTilt: 7, texture: textures.neptune });
        const neptuneOrbit = new Ring(gl, shaderProgram, 59.9, 60.0);
        neptune.attachOrbitRing(neptuneOrbit);

        this.sun = new Planet(gl, shaderProgram, {
            scale: 8,
            dayPeriod: 0,
            yearPeriod: 0,
            orbitDist: 0,
            axisTilt: 0,
            orbitTilt: 0,
            emissive: true,
            texture: textures.sun
        });
        this.sun.attachMoon(mercury);
        this.sun.attachMoon(venus);
        this.sun.attachMoon(earth);
        this.sun.attachMoon(mars);
        this.sun.attachMoon(jupiter);
        this.sun.attachMoon(saturn);
        this.sun.attachMoon(uranus);
        this.sun.attachMoon(neptune);

        this.setupControls();
        this.animate(0);
    }

    setupControls() {
        const btn = document.getElementById("playpause");
        btn.onclick = () => { this.playing = !this.playing; };
        this.canvas.addEventListener("keydown", (e) => {
            switch (e.key) {
                case 'z': this.ship.moveForward(1); break;
                case 'x': this.ship.moveForward(-1); break;
                case 'a': this.ship.moveSideways(-1); break;
                case 'd': this.ship.moveSideways(1); break;
                case 'w': this.ship.moveUp(1); break;
                case 's': this.ship.moveUp(-1); break;
                case 'q': this.ship.rotate(-0.1); break;
                case 'e': this.ship.rotate(0.1); break;
            }
        });

        document.getElementById("toggleOrbits").onclick = () => {
            Planet.showOrbits = !Planet.showOrbits;
        };

        document.getElementById("toggleView").onclick = () => {
            this.viewMode = (this.viewMode + 1) % 3;
        };
    }

    animate(time) {
        const elapsed = (time - this.lastTime) * 0.001;
        this.lastTime = time;
        if (this.playing) {
            this.sun.update(elapsed);
        }
        this.render();
        requestAnimationFrame((t) => this.animate(t));
    }

    render() {
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    this.gl.enable(this.gl.DEPTH_TEST);

    const aspect = this.canvas.width / this.canvas.height;

    if (this.viewMode === 0 || this.viewMode === 2) {
        // Ship View
        const shipView = this.ship.getViewMatrix();
        const shipProj = mat4.create();
        mat4.perspective(shipProj, Math.PI / 3, aspect, 0.1, 200);

        if (this.viewMode === 0) {
            // Split: ship on bottom half
            this.gl.viewport(0, 0, this.canvas.width, this.canvas.height / 2);
        } else {
            // Ship-only: full screen
            this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        }

        this.sun.render(shipView, shipProj);
    }

    if (this.viewMode === 0 || this.viewMode === 1) {
        // Map View
        const mapView = mat4.create();
        mat4.lookAt(mapView, [0, 100, 0], [0, 0, 0], [0, 0, -1]);

        const mapProj = mat4.create();
        mat4.ortho(mapProj, -75, 75, -75, 75, 0.1, 200);

        if (this.viewMode === 0) {
            // Split: map on top half
            this.gl.viewport(0, this.canvas.height / 2, this.canvas.width, this.canvas.height / 2);
        } else {
            // Map-only: full screen
            this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        }

        this.sun.render(mapView, mapProj);
        this.ship.render(mapView, mapProj);
    }
    }
}
