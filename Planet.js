
function createUVSphere(radius, stacks, slices) {
    const positions = [];
    const colors = [];
    const normals = [];
    const texCoords = [];

    for (let i = 0; i <= stacks; i++) {
        const v = i / stacks;
        const theta = v * Math.PI;
        

        for (let j = 0; j <= slices; j++) {
            const u = j / slices;
            texCoords.push(u, 1 - v); 
            const phi = u * 2 * Math.PI;

            const x = Math.sin(theta) * Math.cos(phi);
            const y = Math.cos(theta);
            const z = Math.sin(theta) * Math.sin(phi);

            positions.push(radius * x, radius * y, radius * z);
            const length = Math.sqrt(x*x + y*y + z*z);
            const nx = x / length;
            const ny = y / length;
            const nz = z / length;
            normals.push(nx, ny, nz);
        }
    }

    const indices = [];
    for (let i = 0; i < stacks; i++) {
        for (let j = 0; j < slices; j++) {
            const a = i * (slices + 1) + j;
            const b = a + slices + 1;

            indices.push(a, b, a + 1);
            indices.push(b, b + 1, a + 1);
        }
    }

    return {
        positions: new Float32Array(positions),
        normals: new Float32Array(normals),
        texCoords: new Float32Array(texCoords),
        indices: new Uint16Array(indices),
        vertexCount: indices.length
    };
}

class Planet {
    
    constructor(gl, shaderProgram, params){
        this.gl = gl;
        this.shaderProgram = shaderProgram;

        this.scale = params.scale;
        this.dayPeriod = params.dayPeriod;
        this.yearPeriod = params.yearPeriod;
        this.orbitDist = params.orbitDist;
        this.axisTilt = params.axisTilt * Math.PI / 180;
        this.orbitTilt = params.orbitTilt * Math.PI / 180;
        this.emissive = params.emissive || false;

        this.dayAngle = 0;
        this.yearAngle = 0;

        this.moons = [];

        this.ring = null;
        this.orbitRing = null;

        this.initBuffers();

    }

    initBuffers() {
        const sphere = createUVSphere(this.scale / 2, 20, 20); // 20 stacks/slices for smoothness
    
        this.positionBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, sphere.positions, this.gl.STATIC_DRAW);
    
        this.normalBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.normalBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, sphere.normals, this.gl.STATIC_DRAW);
    
        this.texCoordBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.texCoordBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, sphere.texCoords, this.gl.STATIC_DRAW);

        this.indexBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
        this.gl.bufferData(this.gl.ELEMENT_ARRAY_BUFFER, sphere.indices, this.gl.STATIC_DRAW);
    
        this.vertexCount = sphere.vertexCount;
    }

    attachMoon(moon){
        this.moons.push(moon);
    }

    attachRing(ring) {
        this.ring = ring;
    }

    attachOrbitRing(ring) {
        this.orbitRing = ring;
    }

    update(elapsed){
        this.dayAngle += (2 * Math.PI / 1000) * this.dayPeriod * elapsed;
        this.yearAngle += (2 * Math.PI / 1000) * this.yearPeriod * elapsed;

        for (var moon of this.moons){
            moon.update(elapsed);
        }
    }

    render(viewMatrix, projMatrix, parentMatrix = mat4.create()) {
        const modelMatrix = mat4.create();
        if (this.orbitRing && Planet.showOrbits) {
            const orbitModel = mat4.create();
            mat4.rotate(orbitModel, orbitModel, this.orbitTilt, [0, 0, 1]);
            mat4.translate(orbitModel, orbitModel, [0, 0.01, 0]); // slightly above origin to avoid z-fighting
            this.orbitRing.render(viewMatrix, projMatrix, orbitModel);
        }

        mat4.rotate(modelMatrix, modelMatrix, this.orbitTilt, [0, 0, 1]);
        mat4.rotate(modelMatrix, modelMatrix, this.yearAngle, [0, 1, 0]);
        mat4.translate(modelMatrix, modelMatrix, [this.orbitDist, 0, 0]);

        mat4.rotate(modelMatrix, modelMatrix, this.axisTilt, [0, 0, 1]);
        mat4.rotate(modelMatrix, modelMatrix, this.dayAngle, [0, 1, 0]);

        mat4.mul(modelMatrix, parentMatrix, modelMatrix);

        const gl = this.gl;

        const uModel = gl.getUniformLocation(this.shaderProgram, "u_ModelMatrix");
        const uView = gl.getUniformLocation(this.shaderProgram, "u_ViewMatrix");
        const uProj = gl.getUniformLocation(this.shaderProgram, "u_ProjectionMatrix");

        gl.uniformMatrix4fv(uModel, false, modelMatrix);
        gl.uniformMatrix4fv(uView, false, viewMatrix);
        gl.uniformMatrix4fv(uProj, false, projMatrix);

        const lightPos = gl.getUniformLocation(this.shaderProgram, "u_LightPosition");
        gl.uniform3fv(lightPos, [0, 0, 0]);

        if (this.emissive) {
            // Only ambient for emissive objects
            gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_AmbientColor"), [1.0, 1.0, 0.2]);
            gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_DiffuseColor"), [0.0, 0.0, 0.0]);
            gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_SpecularColor"), [0.0, 0.0, 0.0]);
            gl.uniform1f(gl.getUniformLocation(this.shaderProgram, "u_Shininess"), 1.0);
        } else {
            // Full Phong lighting
            gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_AmbientColor"), [0.1, 0.1, 0.1]);
            gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_DiffuseColor"), [0.4, 0.4, 1.0]);
            gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_SpecularColor"), [1.0, 1.0, 1.0]);
            gl.uniform1f(gl.getUniformLocation(this.shaderProgram, "u_Shininess"), 32.0);
        }

        const posLoc = this.gl.getAttribLocation(this.shaderProgram, "a_Position");
        const normLoc = this.gl.getAttribLocation(this.shaderProgram, "a_Normal");

        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
        this.gl.vertexAttribPointer(posLoc, 3, this.gl.FLOAT, false, 0, 0);
        this.gl.enableVertexAttribArray(posLoc);

        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.normalBuffer);
        this.gl.vertexAttribPointer(normLoc, 3, this.gl.FLOAT, false, 0, 0);
        this.gl.enableVertexAttribArray(normLoc);

        if (this.texture) {
            const texLoc = this.gl.getAttribLocation(this.shaderProgram, "a_TexCoord");
            if (texLoc !== -1) {
                this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.texCoordBuffer);
                this.gl.vertexAttribPointer(texLoc, 2, this.gl.FLOAT, false, 0, 0);
                this.gl.enableVertexAttribArray(texLoc);
            }
        
            const uTex = this.gl.getUniformLocation(this.shaderProgram, "u_Texture");
            this.gl.activeTexture(this.gl.TEXTURE0);
            this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
            this.gl.uniform1i(uTex, 0); // use TEXTURE0
        }

        this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
        this.gl.drawElements(this.gl.TRIANGLES, this.vertexCount, this.gl.UNSIGNED_SHORT, 0);

        if (this.ring) {
            this.ring.render(viewMatrix, projMatrix, modelMatrix);
        }

        for (var moon of this.moons){
            moon.render(viewMatrix, projMatrix, modelMatrix);
        }
    }
}

Planet.showOrbits = true;
