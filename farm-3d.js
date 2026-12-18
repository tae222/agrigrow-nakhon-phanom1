/* ==========================================================================
   โมดูลที่ 3: ระบบจำลองสมาร์ทฟาร์ม 3 มิติ (js/farm-3d.js)
   - แสดงแปลงเพาะปลูก 4 โซนหลัก (ลบฟาร์มตรงกลางออกเพื่อให้ทางเดินกลางโล่งสวยงาม)
   - ปรับแต่ง Low-Poly & Shared Geometry/Material Cache เพื่อลดอาการแล็คกว่า 80%
   ========================================================================== */

// =====================================================================
        // 14. ระบบจำลองสมาร์ทฟาร์ม 3 มิติ (Three.js 3D Digital Twin)
        // =====================================================================
        let threeScene = null;
        let threeCamera = null;
        let threeRenderer = null;
        let threeAnimId = null;
        let plantMeshes3D = [];
        let fruitMeshes3D = [];
        let waterParticles3D = null;
        let waterParticleVelocities = [];
        let sprinklerHeads3D = [];
        let soilBedMeshes3D = [];
        let cloudGroups3D = [];
        let windTurbineRotor3D = null;
        let riverMesh3D = null;
        let nightLampLights3D = [];
        let nightLampBulbs3D = [];
        let sunHaloMesh3D = null;
        let sprinklerOn3D = true;
        let isNightMode3D = false;
        let autoRotate3D = true;
        let ambientLight3D = null;
        let hemiLight3D = null;
        let dirLight3D = null;
        let sunMesh3D = null;
        let greenhouseLight3D = null;
        let greenhouseMesh3D = null;
        let showGreenhouseFrame = false;

        // Smooth Orbit Camera State
        let camTheta = 0.65;
        let camPhi = 0.92;
        let camRadius = 26;
        let targetCamRadius = 26;
        let camTarget = { x: 0, y: 0.6, z: 0 };
        let desiredCamTarget = { x: 0, y: 0.6, z: 0 };
        let isDragging3D = false;
        let prevMouse3D = { x: 0, y: 0 };
        let clock3D = 0;
        let fireflies3D = null;
        let boat3D = null;
        let skyDayTex3D = null;
        let skyNightTex3D = null;
        let skyGoldenTex3D = null;
        let moonMesh3D = null;
        let stars3D = null;
        let shadowsEnabled3D = false;

        // Drone / Free Fly Mode State
        let isFlyMode3D = false;
        let flyPos3D = { x: 0, y: 5.5, z: 16 };
        let flyYaw3D = 0;
        let flyPitch3D = -0.25;
        let flyKeys3D = {};
        let flyBtnFlags3D = { forward: false, backward: false, left: false, right: false, up: false, down: false };

        function initOrResize3DFarm() {
            const container = document.getElementById('threeCanvasContainer');
            if (!container || typeof THREE === 'undefined') return;

            if (!threeRenderer) {
                const w = container.clientWidth || 800;
                const h = container.clientHeight || 440;

                threeScene = new THREE.Scene();
                threeScene.background = new THREE.Color(0xdbeafe);
                threeScene.fog = new THREE.FogExp2(0xe0f2fe, 0.005);

                threeCamera = new THREE.PerspectiveCamera(45, w / h, 0.5, 160);
                threeRenderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
                threeRenderer.setSize(w, h);
                threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
                threeRenderer.shadowMap.enabled = false;
                if (typeof THREE.ACESFilmicToneMapping !== 'undefined') {
                    threeRenderer.toneMapping = THREE.ACESFilmicToneMapping;
                    threeRenderer.toneMappingExposure = 0.88;
                }
                container.innerHTML = '';
                container.appendChild(threeRenderer.domElement);

                // Balanced Natural Morning Sunlight (ไม่สว่างจ้าเกินไป)
                ambientLight3D = new THREE.AmbientLight(0xffffff, 0.52);
                threeScene.add(ambientLight3D);

                hemiLight3D = new THREE.HemisphereLight(0xbae6fd, 0x3f6212, 0.58);
                hemiLight3D.position.set(0, 35, 0);
                threeScene.add(hemiLight3D);

                dirLight3D = new THREE.DirectionalLight(0xfff7ed, 1.05);
                dirLight3D.position.set(18, 28, 16);
                dirLight3D.castShadow = false;
                threeScene.add(dirLight3D);

                // Morning Sun Sphere + Warm Glow Halo in the Sky
                const sunGeo = new THREE.SphereGeometry(2.1, 16, 16);
                const sunMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
                sunMesh3D = new THREE.Mesh(sunGeo, sunMat);
                sunMesh3D.position.set(18, 22, -18);
                threeScene.add(sunMesh3D);

                const haloGeo = new THREE.SphereGeometry(3.2, 16, 16);
                const haloMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.28 });
                sunHaloMesh3D = new THREE.Mesh(haloGeo, haloMat);
                sunHaloMesh3D.position.copy(sunMesh3D.position);
                threeScene.add(sunHaloMesh3D);

                // Floating 3D Clouds
                cloudGroups3D = [];
                const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 });
                const cloudSphereGeo = new THREE.SphereGeometry(1, 8, 6);
                [
                    { x: -12, y: 15.5, z: -14, s: 1.2 },
                    { x: 4, y: 17.0, z: -16, s: 1.45 },
                    { x: 14, y: 14.8, z: -8, s: 1.05 },
                    { x: -16, y: 16.2, z: 4, s: 1.1 }
                ].forEach(cCfg => {
                    const cg = new THREE.Group();
                    [
                        { ox: 0, oy: 0, oz: 0, sx: 1.8, sy: 0.95, sz: 1.2 },
                        { ox: -1.2, oy: -0.15, oz: 0.2, sx: 1.2, sy: 0.75, sz: 0.95 },
                        { ox: 1.3, oy: -0.1, oz: -0.15, sx: 1.3, sy: 0.8, sz: 1.0 }
                    ].forEach(p => {
                        const puff = new THREE.Mesh(cloudSphereGeo, cloudMat);
                        puff.scale.set(p.sx, p.sy, p.sz);
                        puff.position.set(p.ox, p.oy, p.oz);
                        cg.add(puff);
                    });
                    cg.position.set(cCfg.x, cCfg.y, cCfg.z);
                    cg.scale.setScalar(cCfg.s);
                    threeScene.add(cg);
                    cloudGroups3D.push({ group: cg, baseX: cCfg.x, speed: 0.008 + Math.random() * 0.006 });
                });

                greenhouseLight3D = new THREE.PointLight(0xd946ef, 0.0, 20);
                greenhouseLight3D.position.set(6.2, 4.2, -4.8);
                threeScene.add(greenhouseLight3D);

                // Layered Ground Island (Subsoil + Topsoil Grass + Shoreline Stones)
                const subGround = new THREE.Mesh(
                    new THREE.BoxGeometry(29.2, 1.3, 23.2),
                    new THREE.MeshLambertMaterial({ color: 0x475569 })
                );
                subGround.position.y = -0.7;
                threeScene.add(subGround);

                const grass = new THREE.Mesh(
                    new THREE.BoxGeometry(28.4, 0.24, 22.4),
                    new THREE.MeshLambertMaterial({ color: 0x22c55e })
                );
                grass.position.y = -0.02;
                threeScene.add(grass);

                // Central Cross-Pathway with Stepping Stones
                const pathMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
                const pathEW = new THREE.Mesh(new THREE.BoxGeometry(26.5, 0.06, 1.55), pathMat);
                pathEW.position.set(0, 0.11, -0.15);
                threeScene.add(pathEW);

                const pathNS = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.06, 18.8), pathMat);
                pathNS.position.set(0, 0.11, -0.15);
                threeScene.add(pathNS);

                const stoneMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
                for (let s = -11; s <= 11; s += 1.6) {
                    if (Math.abs(s) < 0.8) continue;
                    const st1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.95), stoneMat);
                    st1.position.set(s, 0.13, -0.15);
                    threeScene.add(st1);
                }
                for (let s = -8; s <= 8; s += 1.6) {
                    const st2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.95), stoneMat);
                    st2.position.set(0, 0.13, s - 0.15);
                    threeScene.add(st2);
                }

                // Wooden Perimeter Farm Fence (Back & Sides)
                const fencePostGeo = new THREE.BoxGeometry(0.18, 0.85, 0.18);
                const fenceMat = new THREE.MeshLambertMaterial({ color: 0x92400e });
                const railMat = new THREE.MeshLambertMaterial({ color: 0xb45309 });
                for (let fx = -13.4; fx <= 13.4; fx += 2.68) {
                    const post = new THREE.Mesh(fencePostGeo, fenceMat);
                    post.position.set(fx, 0.5, -10.8);
                    threeScene.add(post);
                }
                const backRailTop = new THREE.Mesh(new THREE.BoxGeometry(27.0, 0.1, 0.1), railMat);
                backRailTop.position.set(0, 0.78, -10.8);
                threeScene.add(backRailTop);
                const backRailMid = new THREE.Mesh(new THREE.BoxGeometry(27.0, 0.1, 0.1), railMat);
                backRailMid.position.set(0, 0.45, -10.8);
                threeScene.add(backRailMid);

                // Mekong River Strip + Embankment Rocks along the front edge
                const riverGeo = new THREE.BoxGeometry(29.2, 0.4, 3.8);
                const riverMat = new THREE.MeshPhongMaterial({ color: 0x0284c7, shininess: 110, specular: 0xbae6fd });
                riverMesh3D = new THREE.Mesh(riverGeo, riverMat);
                riverMesh3D.position.set(0, -0.12, 12.6);
                threeScene.add(riverMesh3D);

                const rockGeo = new THREE.DodecahedronGeometry(0.45, 0);
                const rockMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
                for (let rx = -13.2; rx <= 13.2; rx += 1.85) {
                    const rock = new THREE.Mesh(rockGeo, rockMat);
                    rock.scale.set(1.2, 0.65, 1.0);
                    rock.position.set(rx + (Math.sin(rx) * 0.2), 0.12, 10.85 + Math.cos(rx) * 0.15);
                    rock.rotation.y = rx;
                    threeScene.add(rock);
                }

                // Smart Farm Solar Panel & IoT Weather Station (Back-Center Hub)
                const hubGroup = new THREE.Group();
                hubGroup.position.set(0, 0.12, -9.5);
                const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 3.6, 10), new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
                mast.position.y = 1.8;
                hubGroup.add(mast);
                // Solar Panel
                const solarMount = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 1.15), new THREE.MeshPhongMaterial({ color: 0x1e3a8a, shininess: 95 }));
                solarMount.position.set(-0.9, 1.8, 0);
                solarMount.rotation.x = 0.45;
                hubGroup.add(solarMount);
                // Wind Anemometer Rotor
                windTurbineRotor3D = new THREE.Group();
                windTurbineRotor3D.position.set(0, 3.65, 0);
                const hubCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
                windTurbineRotor3D.add(hubCap);
                for (let b = 0; b < 3; b++) {
                    const arm = new THREE.Group();
                    arm.rotation.y = (b * Math.PI * 2) / 3;
                    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.04), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
                    rod.position.x = 0.28;
                    const cup = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshLambertMaterial({ color: 0xef4444 }));
                    cup.position.x = 0.56;
                    arm.add(rod);
                    arm.add(cup);
                    windTurbineRotor3D.add(arm);
                }
                hubGroup.add(windTurbineRotor3D);
                threeScene.add(hubGroup);

                // Night Pathway Lamps (4 corners of central intersection)
                nightLampLights3D = [];
                nightLampBulbs3D = [];
                const lampPoleGeo = new THREE.CylinderGeometry(0.05, 0.07, 1.85, 8);
                const lampPoleMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
                const bulbGeo = new THREE.SphereGeometry(0.14, 8, 8);
                [
                    { x: -1.1, z: -1.1 },
                    { x: 1.1, z: -1.1 },
                    { x: -1.1, z: 0.9 },
                    { x: 1.1, z: 0.9 }
                ].forEach(lp => {
                    const pole = new THREE.Mesh(lampPoleGeo, lampPoleMat);
                    pole.position.set(lp.x, 1.0, lp.z);
                    threeScene.add(pole);

                    const bMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
                    const bulb = new THREE.Mesh(bulbGeo, bMat);
                    bulb.position.set(lp.x, 1.98, lp.z);
                    threeScene.add(bulb);
                    nightLampBulbs3D.push(bMat);

                    const pLight = new THREE.PointLight(0xfde047, 0.0, 9);
                    pLight.position.set(lp.x, 2.0, lp.z);
                    threeScene.add(pLight);
                    nightLampLights3D.push(pLight);
                });

                // Build 4 Farm Plots (2x2 Grid) with Raised Timber Borders, Irrigation Pipes & Rotating Sprinklers
                const plotConfigs = [
                    { id: 1, x: -6.2, z: -4.8, type: 'yangna', soilColor: 0x78350f },
                    { id: 2, x: 6.2, z: -4.8, type: 'teak', soilColor: 0x5a3818 },
                    { id: 3, x: -6.2, z: 4.5, type: 'payung', soilColor: 0x422006 },
                    { id: 4, x: 6.2, z: 4.5, type: 'kankrao', soilColor: 0x713f12 }
                ];

                sprinklerHeads3D = [];
                soilBedMeshes3D = [];
                const timberMat = new THREE.MeshLambertMaterial({ color: 0x92400e });
                const pipeMat = new THREE.MeshLambertMaterial({ color: 0x0284c7 });
                const sensorPoleMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
                const sensorLedMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });

                plotConfigs.forEach(cfg => {
                    // Raised Soil Bed (shifts color between moist and dry when sprinklers toggle)
                    const wetCol = new THREE.Color(cfg.soilColor);
                    const dryCol = wetCol.clone().lerp(new THREE.Color(0xd6b08c), 0.45);
                    const bed = new THREE.Mesh(
                        new THREE.BoxGeometry(9.6, 0.45, 7.2),
                        new THREE.MeshLambertMaterial({ color: sprinklerOn3D ? wetCol : dryCol })
                    );
                    bed.position.set(cfg.x, 0.22, cfg.z);
                    threeScene.add(bed);
                    soilBedMeshes3D.push({ id: cfg.id, mesh: bed, wetColor: wetCol, dryColor: dryCol });

                    // Timber Frame Borders around each plot
                    const borderFBGeo = new THREE.BoxGeometry(9.85, 0.52, 0.18);
                    const borderLRGeo = new THREE.BoxGeometry(0.18, 0.52, 7.38);
                    const bFront = new THREE.Mesh(borderFBGeo, timberMat);
                    bFront.position.set(cfg.x, 0.26, cfg.z + 3.62);
                    const bBack = new THREE.Mesh(borderFBGeo, timberMat);
                    bBack.position.set(cfg.x, 0.26, cfg.z - 3.62);
                    const bLeft = new THREE.Mesh(borderLRGeo, timberMat);
                    bLeft.position.set(cfg.x - 4.84, 0.26, cfg.z);
                    const bRight = new THREE.Mesh(borderLRGeo, timberMat);
                    bRight.position.set(cfg.x + 4.84, 0.26, cfg.z);
                    threeScene.add(bFront, bBack, bLeft, bRight);

                    // Blue PVC Drip Irrigation Lines (3 rows)
                    for (let r = -1; r <= 1; r++) {
                        const pipe = new THREE.Mesh(
                            new THREE.CylinderGeometry(0.035, 0.035, 8.8, 6),
                            pipeMat
                        );
                        pipe.rotation.z = Math.PI / 2;
                        pipe.position.set(cfg.x, 0.47, cfg.z + r * 2.05 + 0.35);
                        threeScene.add(pipe);
                    }

                    // Rotating 3D Sprinkler Stand in center of each plot
                    const spStand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.1, 8), pipeMat);
                    spStand.position.set(cfg.x, 0.95, cfg.z);
                    threeScene.add(spStand);

                    const spHead = new THREE.Group();
                    spHead.position.set(cfg.x, 1.52, cfg.z);
                    const spBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.06), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
                    spHead.add(spBar);
                    threeScene.add(spHead);
                    sprinklerHeads3D.push({ head: spHead, x: cfg.x, z: cfg.z });

                    // IoT Soil Sensor Stake at corner of each plot
                    const sStake = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.15, 6), sensorPoleMat);
                    sStake.position.set(cfg.x + 4.2, 0.95, cfg.z + 3.0);
                    const sBox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.18), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
                    sBox.position.set(cfg.x + 4.2, 1.5, cfg.z + 3.0);
                    const sLed = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), sensorLedMat);
                    sLed.position.set(cfg.x + 4.2, 1.68, cfg.z + 3.0);
                    threeScene.add(sStake, sBox, sLed);

                    // Realistic Arched Hoop Greenhouse Dome for Plot 2 (toggleable)
                    if (cfg.id === 2) {
                        const ghGroup = new THREE.Group();
                        ghGroup.position.set(cfg.x, 0.45, cfg.z);
                        const archGeo = new THREE.CylinderGeometry(3.75, 3.75, 9.8, 16, 1, false, 0, Math.PI);
                        archGeo.rotateZ(Math.PI / 2);
                        const archMat = new THREE.MeshPhongMaterial({
                            color: 0xe0f2fe,
                            transparent: true,
                            opacity: 0.22,
                            shininess: 100,
                            side: THREE.DoubleSide
                        });
                        const dome = new THREE.Mesh(archGeo, archMat);
                        dome.scale.set(1, 0.95, 1);
                        ghGroup.add(dome);

                        // Metal Ribs
                        const ribMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
                        [-4.8, -2.4, 0, 2.4, 4.8].forEach(rx => {
                            const ribGeo = new THREE.TorusGeometry(3.76, 0.055, 6, 18, Math.PI);
                            ribGeo.rotateY(Math.PI / 2);
                            const rib = new THREE.Mesh(ribGeo, ribMat);
                            rib.position.x = rx;
                            ghGroup.add(rib);
                        });
                        ghGroup.visible = showGreenhouseFrame;
                        greenhouseMesh3D = ghGroup;
                        threeScene.add(ghGroup);
                    }

                    // จัดวางต้นไม้ 3x3 ต้นต่อแปลง (รวม 4 แปลง = 36 ต้น)
                    for (let r = -1; r <= 1; r++) {
                        for (let c = -1; c <= 1; c++) {
                            const px = cfg.x + c * 2.75;
                            const pz = cfg.z + r * 2.05;
                            const treeItem = createBotanicalTreeMesh(cfg.id, px, pz, currentTreePresetKey);
                            threeScene.add(treeItem.rootGroup);
                            plantMeshes3D.push(treeItem);
                        }
                    }
                });

                // 3D Water Sprinkler Particle System (Radial Spray from each Plot Sprinkler)
                const particleCount = 160;
                const pGeo = new THREE.BufferGeometry();
                const positions = new Float32Array(particleCount * 3);
                waterParticleVelocities = [];
                for (let i = 0; i < particleCount; i++) {
                    const sp = sprinklerHeads3D[i % sprinklerHeads3D.length];
                    const angle = Math.random() * Math.PI * 2;
                    const speed = 0.045 + Math.random() * 0.055;
                    const life = Math.random();
                    positions[i * 3] = sp.x + Math.cos(angle) * speed * life * 45;
                    positions[i * 3 + 1] = 1.55 + Math.sin(life * Math.PI) * 1.3;
                    positions[i * 3 + 2] = sp.z + Math.sin(angle) * speed * life * 45;
                    waterParticleVelocities.push({
                        spIdx: i % sprinklerHeads3D.length,
                        vx: Math.cos(angle) * speed,
                        vz: Math.sin(angle) * speed,
                        vy: 0.075 + Math.random() * 0.045
                    });
                }
                pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
                const pMat = new THREE.PointsMaterial({
                    color: 0x38bdf8,
                    size: 0.2,
                    transparent: true,
                    opacity: 0.88
                });
                waterParticles3D = new THREE.Points(pGeo, pMat);
                threeScene.add(waterParticles3D);

                // ฉากสวยงามเพิ่มเติม: ท้องฟ้าไล่สี ภูเขา หญ้า ดอกไม้ โรงนา เรือหางยาว เงาแสงอาทิตย์
                try {
                    buildScenicEnvironment();
                } catch (scenicErr) {
                    console.error('Scenic environment failed, using basic scene:', scenicErr);
                }

                // Pointer & Touch Orbit + Free-Fly Controls
                const domEl = threeRenderer.domElement;
                domEl.style.touchAction = 'none';
                let lastPinchDist3D = 0;

                domEl.addEventListener('mousedown', e => {
                    isDragging3D = true;
                    autoRotate3D = false;
                    prevMouse3D = { x: e.clientX, y: e.clientY };
                });
                window.addEventListener('mouseup', () => { isDragging3D = false; });
                window.addEventListener('mousemove', e => {
                    if (!isDragging3D) return;
                    const dx = e.clientX - prevMouse3D.x;
                    const dy = e.clientY - prevMouse3D.y;
                    prevMouse3D = { x: e.clientX, y: e.clientY };
                    if (isFlyMode3D) {
                        flyYaw3D -= dx * 0.0055;
                        flyPitch3D = Math.max(-1.35, Math.min(1.15, flyPitch3D - dy * 0.0055));
                    } else {
                        camTheta -= dx * 0.008;
                        camPhi = Math.max(0.25, Math.min(1.42, camPhi - dy * 0.007));
                    }
                });
                domEl.addEventListener('wheel', e => {
                    e.preventDefault();
                    if (isFlyMode3D) {
                        const step = -e.deltaY * 0.015;
                        flyPos3D.x += Math.sin(flyYaw3D) * Math.cos(flyPitch3D) * step;
                        flyPos3D.y = Math.max(0.9, Math.min(35, flyPos3D.y + Math.sin(flyPitch3D) * step));
                        flyPos3D.z += Math.cos(flyYaw3D) * Math.cos(flyPitch3D) * step;
                    } else {
                        targetCamRadius = Math.max(9, Math.min(42, targetCamRadius + e.deltaY * 0.015));
                    }
                }, { passive: false });

                // Touch support for mobile (1-finger look/orbit + 2-finger pinch zoom)
                domEl.addEventListener('touchstart', e => {
                    if (e.touches.length === 1) {
                        isDragging3D = true;
                        autoRotate3D = false;
                        lastPinchDist3D = 0;
                        prevMouse3D = { x: e.touches[0].clientX, y: e.touches[0].clientY };
                    } else if (e.touches.length === 2) {
                        isDragging3D = false;
                        const dx = e.touches[0].clientX - e.touches[1].clientX;
                        const dy = e.touches[0].clientY - e.touches[1].clientY;
                        lastPinchDist3D = Math.hypot(dx, dy);
                    }
                }, { passive: false });
                window.addEventListener('touchend', () => { isDragging3D = false; lastPinchDist3D = 0; });
                window.addEventListener('touchcancel', () => { isDragging3D = false; lastPinchDist3D = 0; });
                domEl.addEventListener('touchmove', e => {
                    if (e.touches.length === 2) {
                        e.preventDefault();
                        const dx = e.touches[0].clientX - e.touches[1].clientX;
                        const dy = e.touches[0].clientY - e.touches[1].clientY;
                        const dist = Math.hypot(dx, dy);
                        if (lastPinchDist3D > 0) {
                            const delta = lastPinchDist3D - dist;
                            if (isFlyMode3D) {
                                const step = -delta * 0.05;
                                flyPos3D.x += Math.sin(flyYaw3D) * Math.cos(flyPitch3D) * step;
                                flyPos3D.y = Math.max(0.9, Math.min(35, flyPos3D.y + Math.sin(flyPitch3D) * step));
                                flyPos3D.z += Math.cos(flyYaw3D) * Math.cos(flyPitch3D) * step;
                            } else {
                                targetCamRadius = Math.max(9, Math.min(42, targetCamRadius + delta * 0.06));
                            }
                        }
                        lastPinchDist3D = dist;
                        return;
                    }
                    if (!isDragging3D || e.touches.length !== 1) return;
                    e.preventDefault();
                    const dx = e.touches[0].clientX - prevMouse3D.x;
                    const dy = e.touches[0].clientY - prevMouse3D.y;
                    prevMouse3D = { x: e.touches[0].clientX, y: e.touches[0].clientY };
                    if (isFlyMode3D) {
                        flyYaw3D -= dx * 0.0065;
                        flyPitch3D = Math.max(-1.35, Math.min(1.15, flyPitch3D - dy * 0.0065));
                    } else {
                        camTheta -= dx * 0.008;
                        camPhi = Math.max(0.25, Math.min(1.42, camPhi - dy * 0.007));
                    }
                }, { passive: false });

                // Keyboard controls for Fly Mode (ใช้ e.code เพื่อให้กด WASD ได้แม้แป้นพิมพ์เป็นภาษาไทย!)
                const FLY_ACTIVATE_CODES = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyQ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
                const FLY_PREVENT_CODES = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
                window.addEventListener('keydown', e => {
                    const view3DEl = document.getElementById('view3D');
                    if (!view3DEl || view3DEl.classList.contains('hidden')) return;
                    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
                    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

                    const code = e.code || '';
                    if (code === 'Escape' && isFlyMode3D) {
                        toggle3DFlyMode(false);
                        return;
                    }
                    if (!isFlyMode3D && FLY_ACTIVATE_CODES.includes(code)) {
                        toggle3DFlyMode(true);
                    }
                    if (!isFlyMode3D) return;
                    if (FLY_PREVENT_CODES.includes(code)) {
                        e.preventDefault();
                    }
                    flyKeys3D[code] = true;
                    flyKeys3D[e.key.toLowerCase()] = true;
                });
                window.addEventListener('keyup', e => {
                    if (e.code) flyKeys3D[e.code] = false;
                    flyKeys3D[e.key.toLowerCase()] = false;
                });
                window.addEventListener('blur', () => {
                    flyKeys3D = {};
                    Object.keys(flyBtnFlags3D).forEach(k => { flyBtnFlags3D[k] = false; });
                });

                window.addEventListener('resize', () => {
                    if (!threeRenderer || !threeCamera) return;
                    const cw = container.clientWidth;
                    const ch = container.clientHeight;
                    if (cw > 0 && ch > 0) {
                        threeCamera.aspect = cw / ch;
                        threeCamera.updateProjectionMatrix();
                        threeRenderer.setSize(cw, ch);
                    }
                });

                update3DGrowthStage(90);
                start3DLoop();
            } else {
                const cw = container.clientWidth;
                const ch = container.clientHeight;
                if (cw > 0 && ch > 0) {
                    threeCamera.aspect = cw / ch;
                    threeCamera.updateProjectionMatrix();
                    threeRenderer.setSize(cw, ch);
                }
                start3DLoop();
            }
        }

        // ===== ฉากแวดล้อมสวยงาม (Scenic Environment) =====
        function createSkyTexture3D(stops) {
            const c = document.createElement('canvas');
            c.width = 2;
            c.height = 256;
            const g = c.getContext('2d');
            const gr = g.createLinearGradient(0, 0, 0, 256);
            stops.forEach(s => gr.addColorStop(s[0], s[1]));
            g.fillStyle = gr;
            g.fillRect(0, 0, 2, 256);
            return new THREE.CanvasTexture(c);
        }

        function markShadowCaster(group) {
            if (!shadowsEnabled3D || !group) return;
            group.traverse(o => {
                if (o.isMesh) {
                    o.castShadow = true;
                    o.receiveShadow = true;
                }
            });
        }

        function isFreeGrassSpot3D(x, z) {
            const beds = [[-6.2, -4.8], [6.2, -4.8], [-6.2, 4.5], [6.2, 4.5]];
            for (let i = 0; i < beds.length; i++) {
                if (Math.abs(x - beds[i][0]) < 5.3 && Math.abs(z - beds[i][1]) < 4.1) return false;
            }
            if (Math.abs(x) < 1.3) return false;
            if (Math.abs(z + 0.15) < 1.3) return false;
            if (z > 10.0) return false;
            if (x < -11.2 && z < -7.2) return false;
            return true;
        }

        function buildScenicEnvironment() {
            // 1) ท้องฟ้าไล่สี กลางวัน / เช้า-เย็น (Golden Hour) / กลางคืน
            skyDayTex3D = createSkyTexture3D([[0, '#3b82f6'], [0.45, '#93c5fd'], [0.8, '#e0f2fe'], [1, '#fef3c7']]);
            skyGoldenTex3D = createSkyTexture3D([[0, '#1e3a8a'], [0.35, '#7e22ce'], [0.68, '#f97316'], [1, '#fde047']]);
            skyNightTex3D = createSkyTexture3D([[0, '#020617'], [0.5, '#0f172a'], [1, '#1e3a5f']]);
            threeScene.background = skyDayTex3D;
            threeScene.fog = new THREE.FogExp2(0xdbeafe, 0.0046);

            // พระจันทร์และหมู่ดาวยามค่ำคืนสำหรับวัฏจักรกลางวัน-กลางคืน
            moonMesh3D = new THREE.Mesh(
                new THREE.SphereGeometry(1.55, 14, 14),
                new THREE.MeshBasicMaterial({ color: 0xf8fafc })
            );
            moonMesh3D.position.set(-18, -22, -18);
            moonMesh3D.visible = false;
            threeScene.add(moonMesh3D);

            const starCount = 220;
            const starPos = new Float32Array(starCount * 3);
            for (let i = 0; i < starCount; i++) {
                const th = Math.random() * Math.PI * 2;
                const ph = Math.random() * Math.PI * 0.44;
                const r = 68;
                starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
                starPos[i * 3 + 1] = r * Math.cos(ph) + 2;
                starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
            }
            const starGeo = new THREE.BufferGeometry();
            starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
            stars3D = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.45, transparent: true, opacity: 0.9 }));
            stars3D.visible = false;
            threeScene.add(stars3D);

            // 2) เงาจริงจากแสงอาทิตย์ (เปิดเฉพาะจอคอมเพื่อไม่ให้มือถือสะดุด)
            shadowsEnabled3D = window.innerWidth >= 900;
            if (shadowsEnabled3D) {
                threeRenderer.shadowMap.enabled = true;
                threeRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
                dirLight3D.castShadow = true;
                dirLight3D.shadow.mapSize.set(2048, 2048);
                const sc = dirLight3D.shadow.camera;
                sc.left = -19; sc.right = 19; sc.top = 19; sc.bottom = -19;
                sc.near = 2; sc.far = 80;
                sc.updateProjectionMatrix();
                dirLight3D.shadow.bias = -0.0006;
            }

            // 3) พื้นที่รอบเกาะฟาร์ม: ทุ่งหญ้ากว้าง (สีเขียวธรรมชาติไม่แสบตา) + แม่น้ำโขงกว้างด้านหน้า
            const meadow = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), new THREE.MeshLambertMaterial({ color: 0x4d7c0f }));
            meadow.rotation.x = -Math.PI / 2;
            meadow.position.y = -1.4;
            threeScene.add(meadow);

            const bigRiver = new THREE.Mesh(
                new THREE.PlaneGeometry(320, 30),
                new THREE.MeshPhongMaterial({ color: 0x0ea5e9, shininess: 120, specular: 0xe0f2fe })
            );
            bigRiver.rotation.x = -Math.PI / 2;
            bigRiver.position.set(0, -1.28, 27);
            threeScene.add(bigRiver);

            // 4) ภูเขา/เนินเขาไกลๆ ล้อมรอบ (ฝั่งลาวตรงข้ามแม่น้ำโขง)
            const hillGeo = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
            const hillColors = [0x4d7c0f, 0x3f8f5a, 0x65a30d, 0x2f855a, 0x5b8f4a];
            for (let i = 0; i < 22; i++) {
                const ang = (i / 22) * Math.PI * 2 + Math.sin(i * 1.7) * 0.08;
                const rad = 78 + (i % 3) * 9 + Math.cos(i * 2.3) * 4;
                const hill = new THREE.Mesh(hillGeo, new THREE.MeshLambertMaterial({ color: hillColors[i % hillColors.length] }));
                const sx = 15 + (i % 4) * 4;
                hill.scale.set(sx, 7 + (i % 5) * 2.4, sx * 0.8);
                hill.position.set(Math.cos(ang) * rad, -1.4, Math.sin(ang) * rad);
                hill.rotation.y = ang;
                threeScene.add(hill);
            }

            // 5) หญ้ากระจุก + ดอกไม้ป่า (Instanced เพื่อให้ลื่นไหล)
            const dummy = new THREE.Object3D();
            const tuftCount = 1100;
            const tuftMesh = new THREE.InstancedMesh(
                new THREE.ConeGeometry(0.07, 0.46, 4).translate(0, 0.23, 0),
                new THREE.MeshLambertMaterial({ color: 0xffffff }),
                tuftCount
            );
            const col = new THREE.Color();
            let placed = 0;
            let guard = 0;
            while (placed < tuftCount && guard < 12000) {
                guard++;
                const x = (Math.random() - 0.5) * 27.6;
                const z = (Math.random() - 0.5) * 21.4;
                if (!isFreeGrassSpot3D(x, z)) continue;
                dummy.position.set(x, 0.0, z);
                dummy.rotation.set((Math.random() - 0.5) * 0.35, Math.random() * Math.PI, (Math.random() - 0.5) * 0.35);
                const s = 0.6 + Math.random() * 1.1;
                dummy.scale.set(s, s * (0.8 + Math.random() * 0.8), s);
                dummy.updateMatrix();
                tuftMesh.setMatrixAt(placed, dummy.matrix);
                col.setHSL(0.25 + Math.random() * 0.07, 0.6, 0.30 + Math.random() * 0.2);
                tuftMesh.setColorAt(placed, col);
                placed++;
            }
            tuftMesh.count = placed;
            tuftMesh.instanceMatrix.needsUpdate = true;
            if (tuftMesh.instanceColor) tuftMesh.instanceColor.needsUpdate = true;
            threeScene.add(tuftMesh);

            const flowerCount = 170;
            const flowerMesh = new THREE.InstancedMesh(
                new THREE.SphereGeometry(0.1, 6, 5),
                new THREE.MeshLambertMaterial({ color: 0xffffff }),
                flowerCount
            );
            const flowerPalette = [0xf472b6, 0xfacc15, 0xffffff, 0xc084fc, 0xfb923c, 0xf87171];
            let fp = 0;
            guard = 0;
            while (fp < flowerCount && guard < 8000) {
                guard++;
                const x = (Math.random() - 0.5) * 27.6;
                const z = (Math.random() - 0.5) * 21.4;
                if (!isFreeGrassSpot3D(x, z)) continue;
                dummy.position.set(x, 0.2 + Math.random() * 0.1, z);
                dummy.rotation.set(0, 0, 0);
                const s = 0.8 + Math.random() * 0.7;
                dummy.scale.set(s, s * 0.8, s);
                dummy.updateMatrix();
                flowerMesh.setMatrixAt(fp, dummy.matrix);
                col.setHex(flowerPalette[Math.floor(Math.random() * flowerPalette.length)]);
                flowerMesh.setColorAt(fp, col);
                fp++;
            }
            flowerMesh.count = fp;
            flowerMesh.instanceMatrix.needsUpdate = true;
            if (flowerMesh.instanceColor) flowerMesh.instanceColor.needsUpdate = true;
            threeScene.add(flowerMesh);

            // 6) ต้นไม้ให้ร่มเงาริมเกาะ + พุ่มไม้ประดับ
            const trunkMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
            const crownMats = [new THREE.MeshLambertMaterial({ color: 0x15803d }), new THREE.MeshLambertMaterial({ color: 0x16a34a })];
            [[13.1, 0.4], [-13.1, 0.4]].forEach((p, idx) => {
                const tree = new THREE.Group();
                const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 2.6, 8), trunkMat);
                trunk.position.y = 1.3;
                tree.add(trunk);
                [[0, 3.2, 0, 1.45], [0.7, 2.8, 0.4, 1.0], [-0.7, 2.9, -0.35, 1.05]].forEach(c => {
                    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(c[3], 1), crownMats[idx % 2]);
                    crown.position.set(c[0], c[1], c[2]);
                    tree.add(crown);
                });
                tree.position.set(p[0], 0, p[1]);
                markShadowCaster(tree);
                threeScene.add(tree);
            });
            const bushMat = new THREE.MeshLambertMaterial({ color: 0x22c55e });
            [[13.3, 9.5], [-13.3, 9.5], [13.2, -9.7], [11.8, 9.9], [-11.8, 9.9]].forEach(p => {
                const bush = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), bushMat);
                bush.scale.set(1.2, 0.85, 1.1);
                bush.position.set(p[0], 0.42, p[1]);
                markShadowCaster(bush);
                threeScene.add(bush);
            });

            // 7) โรงเก็บอุปกรณ์การเกษตร (โรงนาสีแดง) + กองฟาง
            const shed = new THREE.Group();
            shed.position.set(-12.4, 0, -9.35);
            const shedBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.3, 1.5), new THREE.MeshLambertMaterial({ color: 0xb91c1c }));
            shedBody.position.y = 0.65;
            shed.add(shedBody);
            const roofMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
            const roofA = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 1.05), roofMat);
            roofA.position.set(0, 1.55, 0.4);
            roofA.rotation.x = 0.62;
            const roofB = roofA.clone();
            roofB.position.z = -0.4;
            roofB.rotation.x = -0.62;
            shed.add(roofA, roofB);
            const door = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.95, 0.06), new THREE.MeshLambertMaterial({ color: 0x422006 }));
            door.position.set(0, 0.48, 0.77);
            shed.add(door);
            markShadowCaster(shed);
            threeScene.add(shed);

            const hayMat = new THREE.MeshLambertMaterial({ color: 0xeab308 });
            [[-12.3, -7.7], [-12.8, -6.9], [-12.2, -6.2]].forEach((p, i) => {
                const hay = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.72, 12), hayMat);
                hay.rotation.z = Math.PI / 2;
                hay.rotation.y = i * 0.5;
                hay.position.set(p[0], 0.42, p[1]);
                markShadowCaster(hay);
                threeScene.add(hay);
            });

            // 8) เรือหางยาวล่องแม่น้ำโขง
            boat3D = new THREE.Group();
            const hull = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.3, 0.72), new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
            hull.position.y = 0.15;
            boat3D.add(hull);
            const bow = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.9, 4), new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
            bow.rotation.z = -Math.PI / 2;
            bow.rotation.x = Math.PI / 4;
            bow.position.set(1.7, 0.18, 0);
            boat3D.add(bow);
            const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.07, 0.74), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
            stripe.position.y = 0.3;
            boat3D.add(stripe);
            const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.8), new THREE.MeshLambertMaterial({ color: 0x0ea5e9 }));
            canopy.position.set(-0.1, 0.95, 0);
            boat3D.add(canopy);
            [[-0.75, 0.3], [0.55, 0.3], [-0.75, -0.3], [0.55, -0.3]].forEach(p => {
                const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.66, 5), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
                post.position.set(p[0], 0.62, p[1]);
                boat3D.add(post);
            });
            const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6), new THREE.MeshLambertMaterial({ color: 0x334155 }));
            tail.rotation.z = Math.PI / 2 + 0.22;
            tail.position.set(-2.1, 0.25, 0);
            boat3D.add(tail);
            const prop = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.07), new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
            prop.position.set(-3.0, 0.05, 0);
            boat3D.add(prop);
            boat3D.position.set(-10, 0.12, 12.9);
            markShadowCaster(boat3D);
            threeScene.add(boat3D);

            // 9) หิ่งห้อยยามค่ำคืน
            const ffCount = 70;
            const ffPos = new Float32Array(ffCount * 3);
            for (let i = 0; i < ffCount; i++) {
                ffPos[i * 3] = (Math.random() - 0.5) * 26;
                ffPos[i * 3 + 1] = 0.6 + Math.random() * 2.4;
                ffPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
            }
            const ffGeo = new THREE.BufferGeometry();
            ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
            fireflies3D = new THREE.Points(ffGeo, new THREE.PointsMaterial({ color: 0xfef08a, size: 0.2, transparent: true, opacity: 0.95 }));
            fireflies3D.visible = false;
            fireflies3D.userData.base = ffPos.slice();
            threeScene.add(fireflies3D);

            // 10) เปิดรับเงาให้พื้นผิวหลักทั้งหมด
            if (shadowsEnabled3D) {
                threeScene.traverse(o => {
                    if (o.isMesh && o.material && (o.material.isMeshLambertMaterial || o.material.isMeshPhongMaterial)) {
                        o.receiveShadow = true;
                    }
                });
                plantMeshes3D.forEach(t => markShadowCaster(t.rootGroup));
            }
        }

        function applyScenicNightState(isNight) {
            if (!threeScene) return;
            if (skyDayTex3D && skyNightTex3D) {
                threeScene.background = isNight ? skyNightTex3D : skyDayTex3D;
            }
            if (threeScene.fog) {
                threeScene.fog.color.setHex(isNight ? 0x0b1226 : 0xdbeafe);
            }
            if (fireflies3D) fireflies3D.visible = isNight;
            if (stars3D) stars3D.visible = isNight;
            if (moonMesh3D) moonMesh3D.visible = isNight;
        }

        // อัปเดตตำแหน่งพระอาทิตย์ พระจันทร์ ดวงดาว สีท้องฟ้า และเงาตามเวลาจริงใน 1 วันโลกจริง
        function updateDiurnalSunAndSky3D(phaseRad) {
            if (!threeScene || !dirLight3D || !ambientLight3D) return null;
            const sunX = Math.cos(phaseRad) * 34;
            const sunY = Math.sin(phaseRad) * 26;
            const sunZ = -18 + Math.cos(phaseRad) * 5;
            const elev = Math.sin(phaseRad); // +1 = เที่ยงวัน, 0 = ขอบฟ้า, -1 = เที่ยงคืน

            if (sunMesh3D) {
                sunMesh3D.position.set(sunX, sunY, sunZ);
                sunMesh3D.visible = sunY > -1.8;
            }
            if (sunHaloMesh3D) {
                sunHaloMesh3D.position.set(sunX, sunY, sunZ);
                sunHaloMesh3D.visible = sunY > -1.8;
            }

            if (moonMesh3D) {
                const moonPhase = phaseRad + Math.PI;
                const mX = Math.cos(moonPhase) * 34;
                const mY = Math.sin(moonPhase) * 26;
                const mZ = -18 + Math.cos(moonPhase) * 5;
                moonMesh3D.position.set(mX, mY, mZ);
                moonMesh3D.visible = mY > -1.5;
            }

            let timeLabel = '☀️ กลางวัน';
            if (elev > 0.28) {
                // กลางวันสดใส (แสงนุ่มนวลสมจริง + เงาขยับตามดวงอาทิตย์)
                isNightMode3D = false;
                if (skyDayTex3D) threeScene.background = skyDayTex3D;
                if (threeScene.fog) threeScene.fog.color.setHex(0xdbeafe);
                dirLight3D.position.set(sunX, Math.max(6, sunY), sunZ + 28);
                dirLight3D.color.setHex(0xfff7ed);
                dirLight3D.intensity = 0.8 + 0.3 * elev;
                ambientLight3D.intensity = 0.48 + 0.08 * elev;
                if (hemiLight3D) hemiLight3D.intensity = 0.52 + 0.08 * elev;
                if (greenhouseLight3D) greenhouseLight3D.intensity = 0.0;
                if (fireflies3D) fireflies3D.visible = false;
                if (stars3D) stars3D.visible = false;
                nightLampLights3D.forEach(l => { l.intensity = 0.0; });
                nightLampBulbs3D.forEach(m => m.color.setHex(0xe2e8f0));
                timeLabel = elev > 0.82 ? '☀️ เที่ยงวัน' : (Math.cos(phaseRad) > 0 ? '🌤️ สาย' : '🌤️ บ่าย');
            } else if (elev >= -0.12) {
                // รุ่งเช้า / ยามเย็นพลบค่ำ (Golden Hour)
                isNightMode3D = false;
                if (skyGoldenTex3D) threeScene.background = skyGoldenTex3D;
                if (threeScene.fog) threeScene.fog.color.setHex(0xfdba74);
                dirLight3D.position.set(sunX, Math.max(4, sunY + 3), sunZ + 26);
                dirLight3D.color.setHex(0xfb923c);
                dirLight3D.intensity = 0.65;
                ambientLight3D.intensity = 0.38;
                if (hemiLight3D) hemiLight3D.intensity = 0.36;
                const duskGlow = elev < 0.08 ? 0.8 : 0.0;
                if (greenhouseLight3D) greenhouseLight3D.intensity = duskGlow;
                if (fireflies3D) fireflies3D.visible = elev < 0.05;
                if (stars3D) stars3D.visible = elev < 0.0;
                nightLampLights3D.forEach(l => { l.intensity = duskGlow; });
                nightLampBulbs3D.forEach(m => m.color.setHex(duskGlow > 0 ? 0xfde047 : 0xe2e8f0));
                timeLabel = Math.cos(phaseRad) > 0 ? '🌅 เช้าตรู่' : '🌇 เย็นพลบค่ำ';
            } else {
                // กลางคืน (แสงจันทร์ + ดวงดาว + หิ่งห้อย + เสาไฟทางเดิน + LED โรงเรือน)
                isNightMode3D = true;
                if (skyNightTex3D) threeScene.background = skyNightTex3D;
                if (threeScene.fog) threeScene.fog.color.setHex(0x0b1226);
                if (moonMesh3D) {
                    dirLight3D.position.set(moonMesh3D.position.x, Math.max(6, moonMesh3D.position.y), moonMesh3D.position.z + 26);
                }
                dirLight3D.color.setHex(0x93c5fd);
                dirLight3D.intensity = 0.28;
                ambientLight3D.intensity = 0.24;
                if (hemiLight3D) hemiLight3D.intensity = 0.16;
                if (greenhouseLight3D) greenhouseLight3D.intensity = 2.6;
                if (fireflies3D) fireflies3D.visible = true;
                if (stars3D) stars3D.visible = true;
                nightLampLights3D.forEach(l => { l.intensity = 1.45; });
                nightLampBulbs3D.forEach(m => m.color.setHex(0xfde047));
                timeLabel = '🌙 กลางคืน';
            }
            const lightBtn = document.getElementById('btn3DLightMode');
            if (lightBtn) {
                lightBtn.textContent = isNightMode3D ? '🌙 แสงบรรยากาศ: กลางคืน + ไฟปลูกพืช LED' : '☀️ แสงบรรยากาศ: กลางวัน';
            }
            return timeLabel;
        }

        function stop3DLoop() {
            if (threeAnimId) {
                cancelAnimationFrame(threeAnimId);
                threeAnimId = null;
            }
        }

        function start3DLoop() {
            if (threeAnimId) cancelAnimationFrame(threeAnimId);
            function animate() {
                const view3DEl = document.getElementById('view3D');
                if (!view3DEl || view3DEl.classList.contains('hidden') || document.hidden) {
                    threeAnimId = null;
                    return;
                }
                threeAnimId = requestAnimationFrame(animate);
                if (!threeRenderer || !threeScene || !threeCamera) return;

                clock3D += 0.025;

                if (isFlyMode3D) {
                    const fwdX = Math.sin(flyYaw3D);
                    const fwdZ = Math.cos(flyYaw3D);
                    const rightX = Math.cos(flyYaw3D);
                    const rightZ = -Math.sin(flyYaw3D);
                    const spd = 0.22;

                    const goFwd = flyKeys3D['KeyW'] || flyKeys3D['ArrowUp'] || flyKeys3D['w'] || flyKeys3D['arrowup'] || flyBtnFlags3D.forward;
                    const goBack = flyKeys3D['KeyS'] || flyKeys3D['ArrowDown'] || flyKeys3D['s'] || flyKeys3D['arrowdown'] || flyBtnFlags3D.backward;
                    const goLeft = flyKeys3D['KeyA'] || flyKeys3D['ArrowLeft'] || flyKeys3D['a'] || flyKeys3D['arrowleft'] || flyBtnFlags3D.left;
                    const goRight = flyKeys3D['KeyD'] || flyKeys3D['ArrowRight'] || flyKeys3D['d'] || flyKeys3D['arrowright'] || flyBtnFlags3D.right;
                    const goUp = flyKeys3D['KeyE'] || flyKeys3D['Space'] || flyKeys3D['e'] || flyKeys3D[' '] || flyBtnFlags3D.up;
                    const goDown = flyKeys3D['KeyQ'] || flyKeys3D['ShiftLeft'] || flyKeys3D['ShiftRight'] || flyKeys3D['q'] || flyKeys3D['shift'] || flyBtnFlags3D.down;

                    if (goFwd) { flyPos3D.x += fwdX * spd; flyPos3D.z += fwdZ * spd; }
                    if (goBack) { flyPos3D.x -= fwdX * spd; flyPos3D.z -= fwdZ * spd; }
                    if (goLeft) { flyPos3D.x += rightX * spd; flyPos3D.z += rightZ * spd; }
                    if (goRight) { flyPos3D.x -= rightX * spd; flyPos3D.z -= rightZ * spd; }
                    if (goUp) { flyPos3D.y += spd * 0.85; }
                    if (goDown) { flyPos3D.y -= spd * 0.85; }

                    flyPos3D.x = Math.max(-42, Math.min(42, flyPos3D.x));
                    flyPos3D.y = Math.max(0.9, Math.min(34, flyPos3D.y));
                    flyPos3D.z = Math.max(-42, Math.min(42, flyPos3D.z));

                    threeCamera.position.set(flyPos3D.x, flyPos3D.y, flyPos3D.z);
                    const lookX = flyPos3D.x + Math.sin(flyYaw3D) * Math.cos(flyPitch3D) * 8;
                    const lookY = flyPos3D.y + Math.sin(flyPitch3D) * 8;
                    const lookZ = flyPos3D.z + Math.cos(flyYaw3D) * Math.cos(flyPitch3D) * 8;
                    threeCamera.lookAt(lookX, lookY, lookZ);
                } else {
                    if (autoRotate3D && !isDragging3D) {
                        camTheta += 0.0028;
                    }

                    // Smooth Damped Camera Transition
                    camRadius += (targetCamRadius - camRadius) * 0.10;
                    camTarget.x += (desiredCamTarget.x - camTarget.x) * 0.10;
                    camTarget.y += (desiredCamTarget.y - camTarget.y) * 0.10;
                    camTarget.z += (desiredCamTarget.z - camTarget.z) * 0.10;

                    // Update camera position from spherical coordinates
                    threeCamera.position.x = camTarget.x + camRadius * Math.sin(camPhi) * Math.sin(camTheta);
                    threeCamera.position.y = camTarget.y + camRadius * Math.cos(camPhi);
                    threeCamera.position.z = camTarget.z + camRadius * Math.sin(camPhi) * Math.cos(camTheta);
                    threeCamera.lookAt(camTarget.x, camTarget.y, camTarget.z);
                }

                // Animate IoT Weather Station Anemometer Rotor
                if (windTurbineRotor3D) {
                    windTurbineRotor3D.rotation.y += 0.07;
                }

                // Animate Floating Clouds
                if (cloudGroups3D && cloudGroups3D.length) {
                    cloudGroups3D.forEach(c => {
                        c.group.position.x += c.speed;
                        if (c.group.position.x > 20) c.group.position.x = -20;
                    });
                }

                // เรือหางยาวล่องผ่านแม่น้ำโขง + หิ่งห้อยลอยเรืองแสงตอนกลางคืน
                if (boat3D) {
                    boat3D.position.x += 0.018;
                    if (boat3D.position.x > 14) boat3D.position.x = -14;
                    boat3D.position.y = 0.12 + Math.sin(clock3D * 2.1) * 0.035;
                    boat3D.rotation.z = Math.sin(clock3D * 1.7) * 0.025;
                }
                if (fireflies3D && fireflies3D.visible) {
                    const fp = fireflies3D.geometry.attributes.position;
                    const base = fireflies3D.userData.base;
                    for (let i = 0; i < fp.count; i++) {
                        fp.setXYZ(
                            i,
                            base[i * 3] + Math.sin(clock3D * 0.8 + i) * 0.6,
                            base[i * 3 + 1] + Math.sin(clock3D * 1.3 + i * 1.7) * 0.4,
                            base[i * 3 + 2] + Math.cos(clock3D * 0.7 + i * 0.9) * 0.6
                        );
                    }
                    fp.needsUpdate = true;
                    fireflies3D.material.opacity = 0.55 + 0.4 * Math.sin(clock3D * 3.0);
                }

                // Gentle Mekong River Wave Bobbing
                if (riverMesh3D) {
                    riverMesh3D.position.y = -0.12 + Math.sin(clock3D * 1.4) * 0.03;
                }

                // Gentle Wind Sway on Botanical Trees
                if (plantMeshes3D && plantMeshes3D.length) {
                    for (let t = 0; t < plantMeshes3D.length; t++) {
                        const root = plantMeshes3D[t].rootGroup;
                        if (root) {
                            root.rotation.z = Math.sin(clock3D * 1.2 + t * 0.7) * 0.015;
                        }
                    }
                }

                // Animate Rotating Sprinkler Heads & Radial Parabolic Water Spray
                if (sprinklerOn3D && sprinklerHeads3D.length) {
                    sprinklerHeads3D.forEach(sp => {
                        sp.head.rotation.y += 0.15;
                    });
                }
                if (waterParticles3D) {
                    waterParticles3D.visible = sprinklerOn3D;
                    if (sprinklerOn3D && waterParticleVelocities.length) {
                        const posAttr = waterParticles3D.geometry.attributes.position;
                        for (let i = 0; i < posAttr.count; i++) {
                            const vel = waterParticleVelocities[i];
                            let x = posAttr.getX(i) + vel.vx;
                            let y = posAttr.getY(i) + vel.vy;
                            let z = posAttr.getZ(i) + vel.vz;
                            vel.vy -= 0.0042;
                            if (y < 0.45) {
                                const sp = sprinklerHeads3D[vel.spIdx];
                                const a = Math.random() * Math.PI * 2;
                                const spd = 0.045 + Math.random() * 0.055;
                                x = sp.x;
                                y = 1.54;
                                z = sp.z;
                                vel.vx = Math.cos(a) * spd;
                                vel.vz = Math.sin(a) * spd;
                                vel.vy = 0.075 + Math.random() * 0.045;
                            }
                            posAttr.setXYZ(i, x, y, z);
                        }
                        posAttr.needsUpdate = true;
                    }
                }

                threeRenderer.render(threeScene, threeCamera);
            }
            animate();
        }

        let currentTreePresetKey = 'preset1';
        let currentFocusedZone = 0;
        let growthTimeLapseTimer = null;

        // แคช Geometry และ Material ร่วมกันทุกต้น (Shared Resource Pool) เพื่อลด Draw Calls และป้องกันอาการแล็ค
        const _sharedMatCache = {};
        function getSharedLambertMat(colorHex) {
            if (!_sharedMatCache[colorHex]) {
                _sharedMatCache[colorHex] = new THREE.MeshLambertMaterial({ color: colorHex });
            }
            return _sharedMatCache[colorHex];
        }
        let _sharedUnitSphereGeo = null;
        function getSharedUnitSphereGeo() {
            if (!_sharedUnitSphereGeo) {
                _sharedUnitSphereGeo = new THREE.SphereGeometry(0.5, 6, 5);
            }
            return _sharedUnitSphereGeo;
        }

        // ฟังก์ชันสร้างใบไม้จริง 3 มิติ (Optimized Low-Poly + Shared Geometry/Material)
        function createLeafBlade(width, length, colorHex, tiltZ, rotY, posY, radialDist) {
            const holder = new THREE.Group();
            holder.rotation.y = rotY;
            holder.position.y = posY;

            const petiole = new THREE.Group();
            petiole.position.x = radialDist;
            petiole.rotation.z = -tiltZ;

            const blade = new THREE.Mesh(getSharedUnitSphereGeo(), getSharedLambertMat(colorHex));
            blade.scale.set(length, 0.12, width);
            blade.position.x = length * 0.44;

            petiole.add(blade);
            holder.add(petiole);
            return holder;
        }

        // ฟังก์ชันสร้างกิ่งใบประกอบแบบขนนก (Optimized Low-Poly + Shared Geometry/Material)
        function createPinnateBranch(branchLen, leafletCount, colorHex, tiltZ, rotY, posY) {
            const holder = new THREE.Group();
            holder.rotation.y = rotY;
            holder.position.y = posY;

            const rachisGroup = new THREE.Group();
            rachisGroup.rotation.z = -tiltZ;

            const rachisGeo = new THREE.CylinderGeometry(0.015, 0.030, branchLen, 5);
            rachisGeo.rotateZ(-Math.PI / 2);
            const rachis = new THREE.Mesh(rachisGeo, getSharedLambertMat(0x451a03));
            rachis.position.x = branchLen * 0.5;
            rachisGroup.add(rachis);

            const stepCount = Math.min(leafletCount, 3);
            const leafMat = getSharedLambertMat(colorHex);
            const sphereGeo = getSharedUnitSphereGeo();
            for (let i = 1; i <= stepCount; i++) {
                const dist = (i / (stepCount + 0.5)) * branchLen;
                [-1, 1].forEach(side => {
                    const lf = new THREE.Mesh(sphereGeo, leafMat);
                    lf.scale.set(0.34, 0.09, 0.20);
                    lf.position.set(dist, 0.01, side * 0.14);
                    lf.rotation.y = side * 0.35;
                    rachisGroup.add(lf);
                });
            }
            const termLf = new THREE.Mesh(sphereGeo, getSharedLambertMat(0x22c55e));
            termLf.scale.set(0.36, 0.09, 0.20);
            termLf.position.set(branchLen + 0.12, 0.01, 0);
            rachisGroup.add(termLf);

            holder.add(rachisGroup);
            return holder;
        }

        function createBotanicalTreeMesh(plotId, px, pz, presetKey) {
            const rootGroup = new THREE.Group();
            rootGroup.position.set(px, 0.45, pz);

            // 1. ถุงเพาะชำกล้าไม้สีดำและดินเพาะ (ขนาดคงที่ 100% ตามความจริง ไม่ยืดหดตามอายุต้นไม้)
            const bagGroup = new THREE.Group();
            const bagGeo = new THREE.CylinderGeometry(0.24, 0.21, 0.36, 14);
            const bagMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
            const bag = new THREE.Mesh(bagGeo, bagMat);
            bag.position.y = 0.18;
            bagGroup.add(bag);

            const soilTopGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.04, 14);
            const soilTopMat = new THREE.MeshLambertMaterial({ color: 0x451a03 });
            const soilTop = new THREE.Mesh(soilTopGeo, soilTopMat);
            soilTop.position.y = 0.35;
            bagGroup.add(soilTop);
            rootGroup.add(bagGroup);

            // 2. อวัยวะของต้นไม้ที่เติบโตตามลำดับเวลาจริง (Stage-by-stage Organogenesis)
            const stemGroup = new THREE.Group();
            stemGroup.position.y = 0.34;
            rootGroup.add(stemGroup);

            // ใบเลี้ยงคู่แรก (Cotyledons: 15-50 วัน)
            const cotyledonGroup = new THREE.Group();
            cotyledonGroup.position.y = 0.48;
            rootGroup.add(cotyledonGroup);
            cotyledonGroup.add(createLeafBlade(0.14, 0.24, 0x4ade80, 0.2, 0, 0, 0.03));
            cotyledonGroup.add(createLeafBlade(0.14, 0.24, 0x4ade80, 0.2, Math.PI, 0, 0.03));

            const lowerCanopy = new THREE.Group();  // ใบจริงชุดล่าง (22+ วัน)
            const midCanopy = new THREE.Group();    // กิ่งแขนงและใบชั้นกลาง (55+ วัน)
            const upperCanopy = new THREE.Group();  // เรือนยอดชั้นบน (95+ วัน)
            const apicalShoot = new THREE.Group();  // ยอดอ่อน/หูใบ/ดอก/ผล (125+ วัน)

            rootGroup.add(lowerCanopy);
            rootGroup.add(midCanopy);
            rootGroup.add(upperCanopy);
            rootGroup.add(apicalShoot);

            // ---------------------------------------------------------
            // แยกการสร้างรูปทรงทางพฤกษศาสตร์จริงตามชุดพันธุ์ไม้ (Preset 1, 2, 3)
            // ---------------------------------------------------------
            if (presetKey === 'preset3') {
                // ชุดที่ 3: ไม้ผลยืนต้น (1: มะม่วง, 2: ขนุน, 3: มะพร้าวน้ำหอม, 4: ส้มโอ)
                if (plotId === 1) {
                    // ต้นมะม่วงอกร่องทอง: พุ่มกลมใบเรียวยาวโค้งลง + ผลมะม่วงสีเหลืองทองห้อยจากกิ่ง
                    const maxH = 1.75;
                    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, maxH, 12), new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
                    trunk.position.y = maxH / 2;
                    stemGroup.add(trunk);

                    for (let i = 0; i < 6; i++) lowerCanopy.add(createLeafBlade(0.22, 0.72, 0x14532d, 0.42, (i * Math.PI * 2) / 6, 0.95, 0.08));
                    for (let i = 0; i < 8; i++) midCanopy.add(createLeafBlade(0.24, 0.78, 0x166534, 0.28, (i * Math.PI * 2) / 8 + 0.3, 1.38, 0.12));
                    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), new THREE.MeshLambertMaterial({ color: 0x15803d }));
                    crown.scale.set(1.2, 0.85, 1.2);
                    crown.position.y = 1.75;
                    upperCanopy.add(crown);

                    // ผลมะม่วงสุกสีเหลืองทองห้อยลงมา 4 ผล
                    for (let i = 0; i < 4; i++) {
                        const a = (i * Math.PI) / 2 + 0.4;
                        const mango = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), new THREE.MeshPhongMaterial({ color: 0xfacc15, shininess: 60 }));
                        mango.scale.set(0.85, 1.45, 0.75);
                        mango.position.set(Math.cos(a) * 0.48, 1.42, Math.sin(a) * 0.48);
                        apicalShoot.add(mango);
                    }
                } else if (plotId === 2) {
                    // ต้นขนุนพันธุ์ทองประเสริฐ: ใบรีสีเขียวเข้มเป็นมัน + ลูกขนุนเกาะตามลำต้นหลัก (Cauliflory)
                    const maxH = 1.85;
                    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, maxH, 12), new THREE.MeshLambertMaterial({ color: 0x713f12 }));
                    trunk.position.y = maxH / 2;
                    stemGroup.add(trunk);

                    for (let i = 0; i < 5; i++) lowerCanopy.add(createLeafBlade(0.34, 0.58, 0x14532d, 0.20, (i * Math.PI * 2) / 5, 1.05, 0.09));
                    for (let i = 0; i < 6; i++) midCanopy.add(createLeafBlade(0.36, 0.62, 0x15803d, 0.12, (i * Math.PI * 2) / 6 + 0.4, 1.45, 0.10));
                    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 1), new THREE.MeshLambertMaterial({ color: 0x16a34a }));
                    crown.position.y = 1.85;
                    upperCanopy.add(crown);

                    // ลูกขนุนเกาะติดลำต้นจริง (Cauliflorous jackfruits on trunk)
                    [ { y: 0.78, a: 0.3 }, { y: 0.96, a: 2.5 }, { y: 1.12, a: 4.4 } ].forEach(jf => {
                        const jack = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), new THREE.MeshLambertMaterial({ color: 0x84cc16 }));
                        jack.scale.set(0.85, 1.45, 0.85);
                        jack.position.set(Math.cos(jf.a) * 0.22, jf.y, Math.sin(jf.a) * 0.22);
                        apicalShoot.add(jack);
                    });
                } else if (plotId === 3) {
                    // ต้นมะพร้าวน้ำหอม: ลำต้นเดี่ยวมีข้อปล้อง + ทางมะพร้าวแผ่โค้งรอบยอด + ทะลายมะพร้าวน้ำหอม
                    const maxH = 1.65;
                    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.18, maxH, 12), new THREE.MeshLambertMaterial({ color: 0x78350f }));
                    trunk.position.y = maxH / 2;
                    stemGroup.add(trunk);

                    for (let i = 0; i < 6; i++) {
                        const a = (i * Math.PI * 2) / 6;
                        lowerCanopy.add(createPinnateBranch(0.95, 5, 0x15803d, 0.38, a, 1.15));
                        midCanopy.add(createPinnateBranch(1.12, 6, 0x16a34a, 0.18, a + 0.5, 1.45));
                    }
                    for (let i = 0; i < 4; i++) {
                        const a = (i * Math.PI * 2) / 4;
                        upperCanopy.add(createPinnateBranch(0.88, 5, 0x22c55e, -0.15, a + 0.25, 1.72));
                        const nut = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), new THREE.MeshPhongMaterial({ color: 0x65a30d, shininess: 55 }));
                        nut.position.set(Math.cos(a) * 0.17, 1.50, Math.sin(a) * 0.17);
                        apicalShoot.add(nut);
                    }
                } else {
                    // ต้นส้มโอหวานริมโขง: พุ่มใบเขียวเข้ม + ลูกส้มโอกลมใหญ่สีเขียวอมเหลือง
                    const maxH = 1.65;
                    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, maxH, 12), new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
                    trunk.position.y = maxH / 2;
                    stemGroup.add(trunk);

                    for (let i = 0; i < 6; i++) lowerCanopy.add(createLeafBlade(0.36, 0.56, 0x15803d, 0.22, (i * Math.PI * 2) / 6, 0.95, 0.08));
                    for (let i = 0; i < 6; i++) midCanopy.add(createLeafBlade(0.38, 0.60, 0x16a34a, 0.12, (i * Math.PI * 2) / 6 + 0.5, 1.35, 0.10));
                    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 10), new THREE.MeshLambertMaterial({ color: 0x22c55e }));
                    crown.scale.set(1.15, 0.85, 1.15);
                    crown.position.y = 1.68;
                    upperCanopy.add(crown);

                    for (let i = 0; i < 4; i++) {
                        const a = (i * Math.PI) / 2 + 0.2;
                        const pomelo = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), new THREE.MeshPhongMaterial({ color: 0xa3e635, shininess: 50 }));
                        pomelo.position.set(Math.cos(a) * 0.44, 1.38, Math.sin(a) * 0.44);
                        apicalShoot.add(pomelo);
                    }
                }
            } else if (presetKey === 'preset2') {
                // ชุดที่ 2: ไม้ป่ามีค่า & สมุนไพร (1: ประดู่ป่า, 2: ชิงชัน, 3: มะค่าโมง, 4: กฤษณา)
                if (plotId === 1) {
                    // ต้นประดู่ป่า: ทรงพุ่มแผ่กว้างเหมือนร่ม + ช่อดอกประดู่สีเหลืองทอง
                    const maxH = 1.90;
                    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.16, maxH, 12), new THREE.MeshLambertMaterial({ color: 0x451a03 }));
                    trunk.position.y = maxH / 2;
                    stemGroup.add(trunk);
                    for (let i = 0; i < 5; i++) lowerCanopy.add(createPinnateBranch(0.75, 4, 0x166534, 0.25, (i * Math.PI * 2) / 5, 1.05));
                    for (let i = 0; i < 6; i++) midCanopy.add(createPinnateBranch(0.95, 5, 0x15803d, 0.15, (i * Math.PI * 2) / 6 + 0.3, 1.48));
                    const umbrella = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), new THREE.MeshLambertMaterial({ color: 0x16a34a }));
                    umbrella.scale.set(1.35, 0.65, 1.35);
                    umbrella.position.y = 1.92;
                    upperCanopy.add(umbrella);
                    // ช่อดอกประดู่สีเหลืองทอง
                    for (let i = 0; i < 5; i++) {
                        const a = (i * Math.PI * 2) / 5;
                        const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
                        flower.position.set(Math.cos(a) * 0.55, 2.05, Math.sin(a) * 0.55);
                        apicalShoot.add(flower);
                    }
                } else if (plotId === 2) {
                    // ต้นชิงชัน: ลำต้นสีน้ำตาลอมม่วง กิ่งใบประกอบขนนกละเอียด
                    const maxH = 1.85;
                    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.14, maxH, 12), new THREE.MeshLambertMaterial({ color: 0x3b0764 }));
                    trunk.position.y = maxH / 2;
                    stemGroup.add(trunk);
                    for (let i = 0; i < 4; i++) lowerCanopy.add(createPinnateBranch(0.70, 5, 0x15803d, 0.22, (i * Math.PI) / 2, 1.0));
                    for (let i = 0; i < 6; i++) midCanopy.add(createPinnateBranch(0.85, 6, 0x16a34a, 0.12, (i * Math.PI * 2) / 6 + 0.4, 1.42));
                    for (let i = 0; i < 5; i++) upperCanopy.add(createPinnateBranch(0.75, 5, 0x22c55e, 0.02, (i * Math.PI * 2) / 5, 1.78));
                    apicalShoot.add(createPinnateBranch(0.55, 4, 0x4ade80, -0.25, 0.5, 2.02));
                } else if (plotId === 3) {
                    // ต้นมะค่าโมง: ลำต้นแข็งแรง พุ่มใบประกอบกว้างสีเขียวเข้ม
                    const maxH = 1.80;
                    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.17, maxH, 12), new THREE.MeshLambertMaterial({ color: 0x713f12 }));
                    trunk.position.y = maxH / 2;
                    stemGroup.add(trunk);
                    for (let i = 0; i < 5; i++) lowerCanopy.add(createPinnateBranch(0.80, 4, 0x14532d, 0.20, (i * Math.PI * 2) / 5, 1.02));
                    for (let i = 0; i < 6; i++) midCanopy.add(createPinnateBranch(0.92, 5, 0x166534, 0.10, (i * Math.PI * 2) / 6 + 0.3, 1.45));
                    const topC = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 1), new THREE.MeshLambertMaterial({ color: 0x15803d }));
                    topC.scale.set(1.25, 0.75, 1.25);
                    topC.position.y = 1.85;
                    upperCanopy.add(topC);
                    apicalShoot.add(createLeafBlade(0.32, 0.58, 0x4ade80, -0.2, 0, 2.15, 0.05));
                } else {
                    // ต้นกฤษณา: ทรงพุ่มพีระมิดใบเรียวมันสีเขียวสด
                    const maxH = 1.95;
                    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.14, maxH, 12), new THREE.MeshLambertMaterial({ color: 0x475569 }));
                    trunk.position.y = maxH / 2;
                    stemGroup.add(trunk);
                    for (let i = 0; i < 7; i++) lowerCanopy.add(createLeafBlade(0.24, 0.58, 0x065f46, 0.25, (i * Math.PI * 2) / 7, 0.92, 0.08));
                    for (let i = 0; i < 6; i++) midCanopy.add(createLeafBlade(0.22, 0.52, 0x047857, 0.18, (i * Math.PI * 2) / 6 + 0.3, 1.35, 0.08));
                    for (let i = 0; i < 5; i++) upperCanopy.add(createLeafBlade(0.20, 0.46, 0x059669, 0.10, (i * Math.PI * 2) / 5, 1.72, 0.07));
                    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.50, 10), new THREE.MeshPhongMaterial({ color: 0x10b981, shininess: 50 }));
                    tip.position.y = 2.08;
                    apicalShoot.add(tip);
                }
            } else {
                // ชุดที่ 1 (ค่าเริ่มต้น): ไม้ป่าเศรษฐกิจ จ.นครพนม (1: ยางนา, 2: สักทอง, 3: พะยูง, 4: กันเกรา)
                if (plotId === 1) {
                    // 1. ต้นยางนา (Dipterocarpus alatus)
                    // เอกลักษณ์จริง: ลำต้นเปลาตรงสูงชะลูด สีน้ำตาลอมเทา ใบเดี่ยวรูปไข่แกมใบหอกแผ่ออกส่วนบน + หูใบหุ้มยอดอ่อนสีแดงอมชมพู
                    const maxStemHeight = 2.15;
                    const trunk = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.075, 0.15, maxStemHeight, 12),
                        new THREE.MeshLambertMaterial({ color: 0x6b4423 })
                    );
                    trunk.position.y = maxStemHeight / 2;
                    stemGroup.add(trunk);

                    for (let i = 0; i < 4; i++) {
                        lowerCanopy.add(createLeafBlade(0.32, 0.68, 0x166534, 0.22, (i * Math.PI) / 2 + 0.3, 1.15, 0.08));
                    }
                    for (let i = 0; i < 6; i++) {
                        const a = (i * Math.PI * 2) / 6;
                        midCanopy.add(createLeafBlade(0.36, 0.78, 0x15803d, 0.15, a, 1.62, 0.09));
                    }
                    const crownCore = new THREE.Mesh(
                        new THREE.DodecahedronGeometry(0.46, 1),
                        new THREE.MeshLambertMaterial({ color: 0x16a34a })
                    );
                    crownCore.position.y = 2.05;
                    upperCanopy.add(crownCore);
                    for (let i = 0; i < 6; i++) {
                        const a = (i * Math.PI * 2) / 6 + 0.4;
                        upperCanopy.add(createLeafBlade(0.30, 0.62, 0x22c55e, -0.08, a, 2.02, 0.12));
                    }
                    // ยอดอ่อนยางนา + หูใบสีแดงอมชมพู (Stipular Bud)
                    const stipuleBud = new THREE.Mesh(
                        new THREE.ConeGeometry(0.09, 0.34, 8),
                        new THREE.MeshPhongMaterial({ color: 0xe11d48, shininess: 45 })
                    );
                    stipuleBud.position.y = 2.52;
                    apicalShoot.add(stipuleBud);
                    apicalShoot.add(createLeafBlade(0.24, 0.48, 0x4ade80, -0.35, 0.8, 2.38, 0.05));
                    apicalShoot.add(createLeafBlade(0.24, 0.48, 0x4ade80, -0.35, 3.9, 2.38, 0.05));

                } else if (plotId === 2) {
                    // 2. ต้นสักทอง (Tectona grandis)
                    // เอกลักษณ์จริง: ลำต้นตรงสีน้ำตาลอ่อน ใบเดี่ยวขนาดใหญ่มาก ออกตรงข้ามกันเป็นคู่สลับตั้งฉาก (Opposite decussate large leaves) สีเขียวอมเหลืองทอง
                    const maxStemHeight = 1.75;
                    const trunk = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.085, 0.15, maxStemHeight, 12),
                        new THREE.MeshLambertMaterial({ color: 0x854d0e })
                    );
                    trunk.position.y = maxStemHeight / 2;
                    stemGroup.add(trunk);

                    // คู่ใบสักขนาดใหญ่ชั้นล่าง (มุม 0° และ 180°)
                    lowerCanopy.add(createLeafBlade(0.58, 0.88, 0x3f6212, 0.25, 0, 0.88, 0.08));
                    lowerCanopy.add(createLeafBlade(0.58, 0.88, 0x3f6212, 0.25, Math.PI, 0.88, 0.08));

                    // คู่ใบสักขนาดใหญ่มากชั้นกลาง (สลับตั้งฉาก 90° และ 270°)
                    midCanopy.add(createLeafBlade(0.68, 1.02, 0x4d7c0f, 0.16, Math.PI / 2, 1.28, 0.09));
                    midCanopy.add(createLeafBlade(0.68, 1.02, 0x4d7c0f, 0.16, (3 * Math.PI) / 2, 1.28, 0.09));

                    // คู่ใบสักชั้นบน (สลับตั้งฉาก 0° และ 180°)
                    upperCanopy.add(createLeafBlade(0.56, 0.86, 0x65a30d, 0.06, 0.15, 1.65, 0.08));
                    upperCanopy.add(createLeafBlade(0.56, 0.86, 0x65a30d, 0.06, Math.PI + 0.15, 1.65, 0.08));

                    // ยอดอ่อนใบสักสีเขียวทอง (Young golden-green shoot)
                    apicalShoot.add(createLeafBlade(0.36, 0.54, 0x84cc16, -0.25, Math.PI / 2 + 0.15, 1.96, 0.04));
                    apicalShoot.add(createLeafBlade(0.36, 0.54, 0x84cc16, -0.25, (3 * Math.PI) / 2 + 0.15, 1.96, 0.04));

                } else if (plotId === 3) {
                    // 3. ต้นพะยูง (Dalbergia cochinchinensis)
                    // เอกลักษณ์จริง: ลำต้นสีน้ำตาลเข้ม แตกกิ่งไม้แขนงเฉียงออกซ้าย-ขวา พร้อมแผงใบประกอบแบบขนนกปลายคี่ (Odd-pinnate compound leaves)
                    const maxStemHeight = 1.85;
                    const trunk = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.07, 0.145, maxStemHeight, 12),
                        new THREE.MeshLambertMaterial({ color: 0x451a03 })
                    );
                    trunk.position.y = maxStemHeight / 2;
                    stemGroup.add(trunk);

                    for (let b = 0; b < 3; b++) {
                        const ang = (b * Math.PI * 2) / 3 + 0.2;
                        lowerCanopy.add(createPinnateBranch(0.68, 4, 0x14532d, 0.25, ang, 0.95));
                    }
                    for (let b = 0; b < 4; b++) {
                        const ang = (b * Math.PI) / 2 + 0.6;
                        midCanopy.add(createPinnateBranch(0.86, 5, 0x15803d, 0.15, ang, 1.38));
                    }
                    for (let b = 0; b < 4; b++) {
                        const ang = (b * Math.PI) / 2 + 0.2;
                        upperCanopy.add(createPinnateBranch(0.74, 4, 0x16a34a, 0.04, ang, 1.75));
                    }
                    apicalShoot.add(createPinnateBranch(0.55, 3, 0x22c55e, -0.35, 0.4, 2.02));
                    apicalShoot.add(createPinnateBranch(0.55, 3, 0x22c55e, -0.35, 3.5, 2.02));

                } else {
                    // 4. ต้นกันเกรา (Fagraea fragrans - ไม้มงคลประจำ จ.นครพนม)
                    // เอกลักษณ์จริง: ทรงพุ่มเป็นฉัตรรูปเจดีย์เรียวสูง 4 ชั้น แตกกิ่งเป็นวงรอบลำต้น ใบเดี่ยวเรียวมันสีเขียวเข้ม
                    const maxStemHeight = 2.05;
                    const trunk = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.068, 0.14, maxStemHeight, 12),
                        new THREE.MeshLambertMaterial({ color: 0x5c3a21 })
                    );
                    trunk.position.y = maxStemHeight / 2;
                    stemGroup.add(trunk);

                    const tier1Cone = new THREE.Mesh(
                        new THREE.ConeGeometry(0.72, 0.55, 12),
                        new THREE.MeshPhongMaterial({ color: 0x064e3b, shininess: 45 })
                    );
                    tier1Cone.position.y = 0.98;
                    lowerCanopy.add(tier1Cone);
                    for (let i = 0; i < 8; i++) {
                        lowerCanopy.add(createLeafBlade(0.22, 0.52, 0x065f46, 0.25, (i * Math.PI * 2) / 8, 0.85, 0.25));
                    }

                    const tier2Cone = new THREE.Mesh(
                        new THREE.ConeGeometry(0.58, 0.52, 12),
                        new THREE.MeshPhongMaterial({ color: 0x065f46, shininess: 50 })
                    );
                    tier2Cone.position.y = 1.40;
                    midCanopy.add(tier2Cone);
                    for (let i = 0; i < 6; i++) {
                        midCanopy.add(createLeafBlade(0.20, 0.45, 0x047857, 0.18, (i * Math.PI * 2) / 6 + 0.3, 1.28, 0.20));
                    }

                    const tier3Cone = new THREE.Mesh(
                        new THREE.ConeGeometry(0.43, 0.48, 12),
                        new THREE.MeshPhongMaterial({ color: 0x047857, shininess: 55 })
                    );
                    tier3Cone.position.y = 1.78;
                    upperCanopy.add(tier3Cone);

                    const tier4Cone = new THREE.Mesh(
                        new THREE.ConeGeometry(0.28, 0.46, 12),
                        new THREE.MeshPhongMaterial({ color: 0x10b981, shininess: 65 })
                    );
                    tier4Cone.position.y = 2.15;
                    apicalShoot.add(tier4Cone);
                }
            }

            markShadowCaster(rootGroup);
            return {
                rootGroup,
                plotId,
                stemGroup,
                cotyledonGroup,
                lowerCanopy,
                midCanopy,
                upperCanopy,
                apicalShoot
            };
        }

        function rebuildAll3DTrees() {
            if (!threeScene) return;
            plantMeshes3D.forEach(item => {
                if (item.rootGroup) threeScene.remove(item.rootGroup);
            });
            plantMeshes3D = [];

            const plotCoords = [
                { id: 1, x: -6.2, z: -4.8 },
                { id: 2, x: 6.2, z: -4.8 },
                { id: 3, x: -6.2, z: 4.5 },
                { id: 4, x: 6.2, z: 4.5 }
            ];
            plotCoords.forEach(cfg => {
                for (let r = -1; r <= 1; r++) {
                    for (let c = -1; c <= 1; c++) {
                        const px = cfg.x + c * 2.75;
                        const pz = cfg.z + r * 2.05;
                        const treeItem = createBotanicalTreeMesh(cfg.id, px, pz, currentTreePresetKey);
                        threeScene.add(treeItem.rootGroup);
                        plantMeshes3D.push(treeItem);
                    }
                }
            });

            const slider = document.getElementById('slider3DGrowth');
            update3DGrowthStage(slider ? slider.value : 90);
        }

        function toggleGrowthTimeLapse3D() {
            const btn = document.getElementById('btnPlayGrowth3D');
            const slider = document.getElementById('slider3DGrowth');
            if (!slider) return;

            if (growthTimeLapseTimer) {
                clearInterval(growthTimeLapseTimer);
                growthTimeLapseTimer = null;
                if (btn) {
                    btn.textContent = '▶ เล่น Time-Lapse การเติบโต';
                    btn.className = 'bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg shadow transition';
                }
                return;
            }

            let curAge = Number(slider.value || 15);
            if (curAge >= 175) curAge = 15;
            if (btn) {
                btn.textContent = '⏸ หยุด Time-Lapse';
                btn.className = 'bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg shadow transition';
            }

            growthTimeLapseTimer = setInterval(() => {
                curAge += 1.5;
                if (curAge >= 180) {
                    curAge = 180;
                    slider.value = curAge;
                    update3DGrowthStage(curAge, true);
                    // จบที่แสงยามสายสดใสเพื่อให้เห็นต้นไม้โตเต็มที่ชัดเจน
                    updateDiurnalSunAndSky3D(1.1);
                    clearInterval(growthTimeLapseTimer);
                    growthTimeLapseTimer = null;
                    if (btn) {
                        btn.textContent = '▶ เล่น Time-Lapse การเติบโต';
                        btn.className = 'bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg shadow transition';
                    }
                    return;
                }
                slider.value = Math.round(curAge);
                update3DGrowthStage(curAge, true);
            }, 55);
        }

        // ฟังก์ชันจำลองการเติบโตตามสรีรวิทยาของกล้าไม้จริง (Realistic Biological Morphogenesis 15 - 180 วัน + วัฏจักรพระอาทิตย์)
        function update3DGrowthStage(ageVal, syncSunCycle) {
            const age = Number(ageVal || 90);
            const t = Math.max(0, Math.min(1, (age - 15) / 165));
            // Sigmoid biological growth curve (โตช้าช่วงตั้งตัว -> พุ่งเร็วช่วงยืดลำต้น -> ชะลอเพื่อสร้างเนื้อไม้ช่วงปลาย)
            const sigmoid = 1 / (1 + Math.exp(-7.5 * (t - 0.42)));

            let diurnalBadge = '';
            if (syncSunCycle) {
                // แบ่งวัฏจักรกลางวัน-กลางคืนตลอดช่วงเติบโต 15-180 วัน (รอบละ 28 วัน เพื่อให้เห็นพระอาทิตย์ขึ้น-ลงเหมือนโลกจริง)
                const phaseRad = 0.22 + ((age - 15) / 28) * Math.PI * 2;
                const lblTime = updateDiurnalSunAndSky3D(phaseRad);
                if (lblTime) diurnalBadge = ` • ${lblTime}`;
            }

            plantMeshes3D.forEach(item => {
                // 1. ลำต้นไม้: ยืดความสูงและขยายขนาดโคนต้นแยกจากถุงชำ (ถุงชำไม่ขยายตาม)
                const stemScaleY = 0.16 + 0.98 * sigmoid;
                const stemScaleXZ = 0.32 + 0.82 * Math.pow(t, 0.75);
                item.stemGroup.scale.set(stemScaleXZ, stemScaleY, stemScaleXZ);

                // 2. ใบเลี้ยงคู่แรก (Cotyledons): ปรากฏช่วง 15-55 วัน แล้วค่อยๆ ร่วงตามธรรมชาติเมื่อต้นโต
                if (age <= 55) {
                    item.cotyledonGroup.visible = true;
                    const cotScale = Math.min(1.0, (age - 10) / 18);
                    item.cotyledonGroup.scale.set(cotScale, cotScale, cotScale);
                    item.cotyledonGroup.position.y = 0.34 + 0.25 * stemScaleY;
                } else {
                    item.cotyledonGroup.visible = false;
                }

                // 3. ใบจริงชั้นล่าง (Lower True Leaves): เริ่มคลี่ออกตั้งแต่อายุ 22 วันขึ้นไป
                if (age >= 22) {
                    item.lowerCanopy.visible = true;
                    const lowProgress = Math.min(1.15, (age - 20) / 55);
                    item.lowerCanopy.scale.set(lowProgress, lowProgress, lowProgress);
                    item.lowerCanopy.position.y = (stemScaleY - 1.0) * 0.45;
                } else {
                    item.lowerCanopy.visible = false;
                }

                // 4. กิ่งแขนงและพุ่มใบชั้นกลาง (Middle Canopy & Branches): เริ่มแตกออกเมื่ออายุ 55 วันขึ้นไป
                if (age >= 55) {
                    item.midCanopy.visible = true;
                    const midProgress = Math.min(1.18, (age - 52) / 65);
                    item.midCanopy.scale.set(midProgress, midProgress, midProgress);
                    item.midCanopy.position.y = (stemScaleY - 1.0) * 0.75;
                } else {
                    item.midCanopy.visible = false;
                }

                // 5. เรือนยอดชั้นบน (Upper Crown): เริ่มสร้างทรงพุ่มสมบูรณ์เมื่ออายุ 95 วันขึ้นไป
                if (age >= 95) {
                    item.upperCanopy.visible = true;
                    const upProgress = Math.min(1.18, (age - 92) / 55);
                    item.upperCanopy.scale.set(upProgress, upProgress, upProgress);
                    item.upperCanopy.position.y = (stemScaleY - 1.0) * 1.05;
                } else {
                    item.upperCanopy.visible = false;
                }

                // 6. ยอดอ่อน/ฉัตรยอดสุด/หูใบแดงยางนา/ผลไม้ (Apical Shoot): แตกยอดเต็มที่ช่วง 125-180 วัน
                if (age >= 125) {
                    item.apicalShoot.visible = true;
                    const topProgress = Math.min(1.2, (age - 122) / 45);
                    item.apicalShoot.scale.set(topProgress, topProgress, topProgress);
                    item.apicalShoot.position.y = (stemScaleY - 1.0) * 1.25;
                } else {
                    item.apicalShoot.visible = false;
                }
            });

            let stageName = 'ระยะที่ 1: งอกใบเลี้ยงและตั้งตัวในถุงชำ';
            if (age >= 140) stageName = 'ระยะที่ 4: กล้าไม้เนื้อไม้แข็งแรงพร้อมย้ายปลูก (เกณฑ์กรมป่าไม้)';
            else if (age >= 90) stageName = 'ระยะที่ 3: แตกกิ่งแขนงและสร้างเรือนยอดประจำพันธุ์';
            else if (age >= 45) stageName = 'ระยะที่ 2: ยืดลำต้นและคลี่ใบจริงชุดแรก';

            const lbl = document.getElementById('sim3DAgeLabel');
            if (lbl) lbl.textContent = `อายุกล้าไม้ ${Math.round(age)} วัน (${stageName})${diurnalBadge}`;

            let heightCm = 7.5 + 42.0 * sigmoid;
            let leavesCount = Math.max(2, Math.round(2 + 18 * sigmoid));
            if (currentFocusedZone === 1) {
                heightCm = 9.0 + 48.0 * sigmoid;
                leavesCount = Math.max(2, Math.round(2 + 14 * sigmoid));
            } else if (currentFocusedZone === 2) {
                heightCm = 8.0 + 40.0 * sigmoid;
                leavesCount = Math.max(2, Math.round(2 + Math.floor(8 * sigmoid) * 2));
            } else if (currentFocusedZone === 3) {
                heightCm = 7.5 + 41.0 * sigmoid;
                leavesCount = Math.max(4, Math.round(4 + 32 * sigmoid));
            } else if (currentFocusedZone === 4) {
                heightCm = 6.0 + 34.0 * sigmoid;
                leavesCount = Math.max(4, Math.round(4 + 28 * sigmoid));
            }

            const hEl = document.getElementById('inspector3DHeight');
            const lEl = document.getElementById('inspector3DLeaves');
            if (hEl) hEl.textContent = `${heightCm.toFixed(1)} ซม.`;
            if (lEl) lEl.textContent = `${leavesCount} ใบ/ต้น`;
            sync3DSprinklerMoistureUI(currentFocusedZone);
        }

        function sync3DSprinklerMoistureUI(zoneIdx) {
            const zone = typeof zoneIdx === 'number' ? zoneIdx : currentFocusedZone;

            // Update 3D soil bed appearance (moist dark brown vs drier lighter brown)
            soilBedMeshes3D.forEach(item => {
                if (!item || !item.mesh || !item.mesh.material) return;
                const plotWaterOn = (typeof iotState !== 'undefined' && iotState[item.id])
                    ? iotState[item.id].water !== false
                    : sprinklerOn3D;
                const isWet = sprinklerOn3D && plotWaterOn;
                item.mesh.material.color.copy(isWet ? item.wetColor : item.dryColor);
            });

            // Compute soil moisture for focused plot or farm overview
            let baseMoist = 72;
            if (typeof logs !== 'undefined' && Array.isArray(logs) && logs.length > 0) {
                if (zone >= 1 && zone <= 4 && typeof plots !== 'undefined' && plots[zone - 1]) {
                    const pid = plots[zone - 1].id;
                    const pLogs = logs.filter(r => r.plotId === pid).sort((a, b) => b.ageDays - a.ageDays);
                    if (pLogs.length > 0 && Number.isFinite(Number(pLogs[0].moisture))) {
                        baseMoist = Number(pLogs[0].moisture);
                    }
                } else {
                    const allM = logs.map(r => Number(r.moisture)).filter(n => Number.isFinite(n));
                    if (allM.length > 0) {
                        baseMoist = allM.reduce((a, b) => a + b, 0) / allM.length;
                    }
                }
            }

            const effectiveMoist = sprinklerOn3D
                ? Math.min(92, Math.max(45, Math.round(baseMoist)))
                : Math.max(38, Math.round(baseMoist - 14));

            const mEl = document.getElementById('inspector3DMoist');
            if (mEl) {
                mEl.textContent = sprinklerOn3D
                    ? `${effectiveMoist}% RH`
                    : `${effectiveMoist}% RH (ดินแห้ง)`;
                mEl.className = sprinklerOn3D ? 'text-sky-300 font-extrabold' : 'text-amber-400 font-extrabold';
            }
        }

        function toggle3DSprinklers() {
            sprinklerOn3D = !sprinklerOn3D;
            const btn = document.getElementById('btn3DSprinkler');
            if (btn) {
                btn.textContent = sprinklerOn3D ? '💦 สปริงเกลอร์ 3D: เปิด (ON)' : '💦 สปริงเกลอร์ 3D: ปิด (OFF)';
                btn.className = sprinklerOn3D
                    ? 'bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition shadow'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-bold px-3.5 py-2 rounded-xl transition';
            }
            if (typeof iotState !== 'undefined' && typeof plots !== 'undefined' && Array.isArray(plots)) {
                plots.forEach(p => {
                    if (!iotState[p.id]) iotState[p.id] = { water: sprinklerOn3D, fan: false, light: false, fert: false };
                    else iotState[p.id].water = sprinklerOn3D;
                });
            }
            sync3DSprinklerMoistureUI(currentFocusedZone);
            if (typeof renderOverview === 'function') renderOverview();
            if (typeof renderBlueprint === 'function') renderBlueprint();
            showToast(sprinklerOn3D
                ? 'เปิดสปริงเกลอร์ 3 มิติแล้ว — ความชื้นในดินเพิ่มขึ้น'
                : 'ปิดสปริงเกลอร์ 3 มิติแล้ว — ความชื้นในดินลดลง');
        }

        function toggle3DLightMode() {
            isNightMode3D = !isNightMode3D;
            const btn = document.getElementById('btn3DLightMode');
            if (threeScene && ambientLight3D && dirLight3D && greenhouseLight3D) {
                if (isNightMode3D) {
                    threeScene.background = new THREE.Color(0x020617);
                    threeScene.fog = new THREE.FogExp2(0x020617, 0.015);
                    ambientLight3D.intensity = 0.25;
                    if (hemiLight3D) hemiLight3D.intensity = 0.15;
                    dirLight3D.position.set(-18, 22, -12);
                    dirLight3D.color.setHex(0x93c5fd);
                    dirLight3D.intensity = 0.28;
                    greenhouseLight3D.intensity = 2.6;
                    if (sunMesh3D) sunMesh3D.visible = false;
                    applyScenicNightState(true);
                    if (sunHaloMesh3D) sunHaloMesh3D.visible = false;
                    if (moonMesh3D) moonMesh3D.position.set(-18, 22, -18);
                    nightLampLights3D.forEach(l => { l.intensity = 1.45; });
                    nightLampBulbs3D.forEach(m => m.color.setHex(0xfde047));
                    if (btn) btn.textContent = '🌙 แสงบรรยากาศ: กลางคืน + ไฟปลูกพืช LED';
                } else {
                    threeScene.background = new THREE.Color(0xdbeafe);
                    threeScene.fog = new THREE.FogExp2(0xdbeafe, 0.0046);
                    ambientLight3D.intensity = 0.52;
                    if (hemiLight3D) hemiLight3D.intensity = 0.58;
                    dirLight3D.position.set(18, 28, 16);
                    dirLight3D.color.setHex(0xfff7ed);
                    dirLight3D.intensity = 1.05;
                    greenhouseLight3D.intensity = 0.0;
                    if (sunMesh3D) { sunMesh3D.position.set(18, 22, -18); sunMesh3D.visible = true; }
                    applyScenicNightState(false);
                    if (sunHaloMesh3D) { sunHaloMesh3D.position.set(18, 22, -18); sunHaloMesh3D.visible = true; }
                    nightLampLights3D.forEach(l => { l.intensity = 0.0; });
                    nightLampBulbs3D.forEach(m => m.color.setHex(0xe2e8f0));
                    if (btn) btn.textContent = '☀️ แสงบรรยากาศ: กลางวัน';
                }
            }
            showToast(isNightMode3D ? 'สลับเป็นโหมดกลางคืน + เปิดไฟโรงเรือน LED และไฟทางเดิน 3 มิติ' : 'สลับเป็นโหมดแสงกลางวันนุ่มนวลสบายตา');
        }

        function setFlyMoveFlag(dir, isDown) {
            if (dir in flyBtnFlags3D) {
                flyBtnFlags3D[dir] = Boolean(isDown);
            }
        }

        function toggle3DFlyMode(forceState) {
            isFlyMode3D = typeof forceState === 'boolean' ? forceState : !isFlyMode3D;
            const btn = document.getElementById('btn3DFlyMode');
            const hud = document.getElementById('fly3DControlHud');
            if (isFlyMode3D && threeCamera) {
                autoRotate3D = false;
                flyPos3D = {
                    x: threeCamera.position.x,
                    y: Math.max(1.5, threeCamera.position.y),
                    z: threeCamera.position.z
                };
                const dx = camTarget.x - flyPos3D.x;
                const dy = camTarget.y - flyPos3D.y;
                const dz = camTarget.z - flyPos3D.z;
                const distXZ = Math.sqrt(dx * dx + dz * dz) || 1;
                flyYaw3D = Math.atan2(dx, dz);
                flyPitch3D = Math.max(-1.2, Math.min(1.0, Math.atan2(dy, distXZ)));
            }
            if (btn) {
                btn.textContent = isFlyMode3D ? '✈️ โหมดบินสำรวจ: เปิด (กดเพื่อกลับ)' : '✈️ โหมดบินสำรวจ: ปิด';
                btn.className = isFlyMode3D
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold px-3.5 py-2 rounded-xl transition shadow-lg ring-2 ring-amber-200'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold px-3.5 py-2 rounded-xl transition shadow';
            }
            if (hud) {
                hud.classList.toggle('hidden', !isFlyMode3D);
            }
            showToast(isFlyMode3D
                ? '✈️ เปิดโหมดบินสำรวจ 3 มิติแล้ว! ใช้ WASD/ลูกศร หรือปุ่มบนจอ + ลากหันมุมกล้อง 360° ได้เลย'
                : '🔄 กลับมาที่โหมดหมุนรอบฟาร์ม (Orbit) แล้ว');
        }

        function toggle3DAutoRotate() {
            autoRotate3D = !autoRotate3D;
            showToast(autoRotate3D ? 'เปิดการหมุนมุมกล้อง 3 มิติอัตโนมัติ' : 'หยุดหมุนมุมกล้องอัตโนมัติ');
        }

        function toggle3DGreenhouseFrame() {
            showGreenhouseFrame = !showGreenhouseFrame;
            if (greenhouseMesh3D) {
                greenhouseMesh3D.visible = showGreenhouseFrame;
            }
            const btn = document.getElementById('btn3DGreenhouse');
            if (btn) {
                btn.textContent = showGreenhouseFrame ? '🏛️ กรอบโรงเรือน: แสดงอยู่ (เปิด)' : '🏛️ กรอบโรงเรือน: ซ่อนแล้ว (ปิด)';
                btn.className = showGreenhouseFrame
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-2 rounded-xl transition shadow'
                    : 'bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 text-xs font-bold px-3 py-2 rounded-xl transition';
            }
            showToast(showGreenhouseFrame ? 'เปิดแสดงโครงโรงเรือนโปร่งแสงครอบแปลงที่ 2' : 'ซ่อนกรอบโรงเรือนสีขาวเรียบร้อย (แปลงเปิดโล่ง)');
        }

        // (TREE_PRESETS ถูกแยกเก็บไว้ในไฟล์ js/config-data.js แล้ว)

        function changeTreePreset(presetKey) {
            currentTreePresetKey = presetKey || 'preset1';
            const list = TREE_PRESETS[currentTreePresetKey] || TREE_PRESETS.preset1;
            plots = JSON.parse(JSON.stringify(list));
            saveData();
            renderPlotSelectors();
            renderBlueprint();
            renderKanban();
            renderOverview();
            renderDashboard();
            renderPlotsTable();

            const p1 = document.getElementById('btnFocusP1');
            const p2 = document.getElementById('btnFocusP2');
            const p3 = document.getElementById('btnFocusP3');
            const p4 = document.getElementById('btnFocusP4');
            if (p1 && list[0]) p1.textContent = `${list[0].icon} แปลง 1 ${list[0].shortName || ''}`;
            if (p2 && list[1]) p2.textContent = `${list[1].icon} แปลง 2 ${list[1].shortName || ''}`;
            if (p3 && list[2]) p3.textContent = `${list[2].icon} แปลง 3 ${list[2].shortName || ''}`;
            if (p4 && list[3]) p4.textContent = `${list[3].icon} แปลง 4 ${list[3].shortName || ''}`;

            rebuildAll3DTrees();
            focus3DCamera(0);
            if (typeof init30MinTelemetryData === 'function') { init30MinTelemetryData(true); render30MinReport(); }
            showToast(`เปลี่ยนโมเดลต้นไม้ 3D และชุดพันธุ์ไม้เป็น: ${document.getElementById('selectTreePreset').selectedOptions[0].text}`);
        }

        function focus3DCamera(zoneIdx) {
            if (isFlyMode3D) {
                toggle3DFlyMode(false);
            }
            currentFocusedZone = zoneIdx || 0;
            const coords = [
                { x: 0, z: 0, r: 26 },
                { x: -6.2, z: -4.8, r: 11.8 },
                { x: 6.2, z: -4.8, r: 11.8 },
                { x: -6.2, z: 4.5, r: 11.8 },
                { x: 6.2, z: 4.5, r: 11.8 }
            ];
            const c = coords[zoneIdx] || coords[0];
            desiredCamTarget = { x: c.x, y: 1.1, z: c.z };
            targetCamRadius = c.r;

            let title = '🌍 ภาพรวมแปลงเพาะปลูกต้นไม้ จ.นครพนม';
            let sub = 'แสดงแปลงเพาะปลูกต้นไม้ทั้งหมด 4 โซน';
            if (zoneIdx >= 1 && zoneIdx <= 4 && plots[zoneIdx - 1]) {
                const p = plots[zoneIdx - 1];
                title = `${p.icon} ${p.name}`;
                sub = p.zone;
            }

            const titleEl = document.getElementById('inspector3DTitle');
            const zoneEl = document.getElementById('inspector3DZone');
            if (titleEl) titleEl.textContent = title;
            if (zoneEl) zoneEl.textContent = sub;

            const slider = document.getElementById('slider3DGrowth');
            update3DGrowthStage(slider ? slider.value : 90);
            showToast(`ซูมกล้อง 3 มิติไปยัง: ${title}`);
        }
