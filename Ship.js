class Ship {
    constructor(gl, shaderProgram) {
        this.gl = gl;
        this.shaderProgram = shaderProgram;

        this.position = vec3.fromValues(0, 0, 50);
        this.angle = 0;

        this.initBuffers();
    }

    initBuffers() {
        const size = 1.5;

        const vertices = new Float32Array([
            0, 0, size,
            -size, 0, -size,
            size, 0, -size,
        ]);

        const colors = new Float32Array([
            1, 1, 1,
            1, 1, 1,
            1, 1, 1,
        ]);

        const normals = new Float32Array([
            0, 1, 0,
            0, 1, 0,
            0, 1, 0
        ]);

        this.positionBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, vertices, this.gl.STATIC_DRAW);

        this.colorBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.colorBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, colors, this.gl.STATIC_DRAW);   
        
        this.normalBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.normalBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, normals, this.gl.STATIC_DRAW);
    }

    moveForward(delta) {
        this.position[0] += Math.sin(this.angle) * delta;
        this.position[2] += Math.cos(this.angle) * delta;
    }

    moveSideways(delta) {
        this.position[0] += delta * Math.cos(this.angle);
        this.position[2] -= delta * Math.sin(this.angle);
    }

    moveUp(delta) {
        this.position[1] += delta;
    }

    rotate(delta) {
        this.angle += delta;
    }

    getViewMatrix() {
        const eye = vec3.clone(this.position);
        const center = vec3.fromValues(
            eye[0] + Math.sin(this.angle),
            eye[1],
            eye[2] + Math.cos(this.angle)
        );

        const up = vec3.fromValues(0, 1, 0);

        const view = mat4.create();
        mat4.lookAt(view, eye, center, up);
        return view;
    }

    render(viewMatrix, projMatrix) {
        const modelMatrix = mat4.create();
        mat4.translate(modelMatrix, modelMatrix, this.position);
        mat4.rotateY(modelMatrix, modelMatrix, this.angle);

        const gl = this.gl;

        // Set matrix uniforms
        gl.uniformMatrix4fv(gl.getUniformLocation(this.shaderProgram, "u_ModelMatrix"), false, modelMatrix);
        gl.uniformMatrix4fv(gl.getUniformLocation(this.shaderProgram, "u_ViewMatrix"), false, viewMatrix);
        gl.uniformMatrix4fv(gl.getUniformLocation(this.shaderProgram, "u_ProjectionMatrix"), false, projMatrix);

        // Emissive lighting: only ambient (white), no diffuse/specular
        gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_LightPosition"), [0, 0, 0]); // still needed
        gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_AmbientColor"), [1.0, 1.0, 1.0]);
        gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_DiffuseColor"), [0.0, 0.0, 0.0]);
        gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_SpecularColor"), [0.0, 0.0, 0.0]);
        gl.uniform1f(gl.getUniformLocation(this.shaderProgram, "u_Shininess"), 1.0);

        // Set attributes
        const posLoc = gl.getAttribLocation(this.shaderProgram, "a_Position");
        const normLoc = gl.getAttribLocation(this.shaderProgram, "a_Normal");

        gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
        gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(posLoc);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.normalBuffer);
        gl.vertexAttribPointer(normLoc, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(normLoc);

        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
}