class Ring {
    constructor(gl, shaderProgram, innerRadius, outerRadius, segments = 64) {
        this.gl = gl;
        this.shaderProgram = shaderProgram;
        this.innerRadius = innerRadius;
        this.outerRadius = outerRadius;
        this.segments = segments;

        this.initBuffers();
    }

    initBuffers() {
        const positions = [];
        const colors = [];

        const angleStep = (2 * Math.PI) / this.segments;

        for (let i = 0; i <= this.segments; i++) {
            const angle = i * angleStep;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);

            // Outer vertex
            positions.push(this.outerRadius * cos, 0, this.outerRadius * sin);
            colors.push(1.0, 1.0, 0.0); // yellowish ring

            // Inner vertex
            positions.push(this.innerRadius * cos, 0, this.innerRadius * sin);
            colors.push(1.0, 1.0, 0.0);
        }

        this.vertexCount = positions.length / 3;

        this.positionBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(positions), this.gl.STATIC_DRAW);

        this.colorBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.colorBuffer);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(colors), this.gl.STATIC_DRAW);
    }

    render(viewMatrix, projMatrix, modelMatrix) {
        const gl = this.gl;
    
        // MVP matrices
        gl.uniformMatrix4fv(gl.getUniformLocation(this.shaderProgram, "u_ModelMatrix"), false, modelMatrix);
        gl.uniformMatrix4fv(gl.getUniformLocation(this.shaderProgram, "u_ViewMatrix"), false, viewMatrix);
        gl.uniformMatrix4fv(gl.getUniformLocation(this.shaderProgram, "u_ProjectionMatrix"), false, projMatrix);
    
        // Emissive light only (e.g. glowing yellow)
        gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_LightPosition"), [0, 0, 0]);
        gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_AmbientColor"), [1.0, 1.0, 0.0]);
        gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_DiffuseColor"), [0.0, 0.0, 0.0]);
        gl.uniform3fv(gl.getUniformLocation(this.shaderProgram, "u_SpecularColor"), [0.0, 0.0, 0.0]);
        gl.uniform1f(gl.getUniformLocation(this.shaderProgram, "u_Shininess"), 1.0);
    
        // Attributes
        const posLoc = gl.getAttribLocation(this.shaderProgram, "a_Position");
        const normLoc = gl.getAttribLocation(this.shaderProgram, "a_Normal");
    
        gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
        gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(posLoc);
    
        // Fake normal pointing up for all vertices
        const normals = new Float32Array(this.vertexCount * 3).fill(0);
        for (let i = 1; i < normals.length; i += 3) {
            normals[i] = 1.0;
        }
    
        const normalBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, normals, gl.STATIC_DRAW);
        gl.vertexAttribPointer(normLoc, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(normLoc);
    
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.vertexCount);
    }
}