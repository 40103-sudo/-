let scene, camera, renderer;

// ฐานข้อมูลยี่ห้อรองเท้า
const shoeRecommendations = {
    eu: {
        small: {
            sizes: [20, 21, 22, 23, 24],
            brands: [
                { name: 'Nike', logo: '👟', description: 'รองเท้ากีฬา คุณภาพสูง' },
                { name: 'Adidas', logo: '👟', description: 'ตัวจริงเด็ก' },
                { name: 'Puma', logo: '🏃', description: 'เบาและนุ่ม' }
            ]
        },
        medium: {
            sizes: [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42],
            brands: [
                { name: 'Nike', logo: '👟', description: 'รองเท้าดีไซน์สวยงาม' },
                { name: 'Adidas', logo: '👟', description: 'ยี่ห้อดังระดับโลก' },
                { name: 'New Balance', logo: '⚪', description: 'สวมใส่สบาย' },
                { name: 'Converse', logo: '🎯', description: 'สไตล์คลาสสิก' },
                { name: 'Vans', logo: '📦', description: 'สเก็ตบอร์ด สไตล์' }
            ]
        },
        large: {
            sizes: [43, 44, 45, 46, 47, 48],
            brands: [
                { name: 'Nike', logo: '👟', description: 'ไซส์ใหญ่พิเศษ' },
                { name: 'Adidas', logo: '👟', description: 'สำหรับหนุ่มโตชาย' },
                { name: 'Timberland', logo: '🥾', description: 'หนาแน่น ทนทาน' },
                { name: 'Caterpillar', logo: '👞', description: 'รองเท้าก่อสร้าง' }
            ]
        }
    },
    us: {
        small: {
            sizes: [3, 4, 5, 6, 7, 8],
            brands: [
                { name: 'Nike Kids', logo: '👟', description: 'สำหรับเด็ก' },
                { name: 'Adidas Kids', logo: '👟', description: 'เด็กเล็ก' }
            ]
        },
        medium: {
            sizes: [8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13],
            brands: [
                { name: 'Nike', logo: '👟', description: 'รองเท้าดังชื่นชอบ' },
                { name: 'Adidas', logo: '👟', description: 'ยี่ห้อดี มีคุณภาพ' },
                { name: 'New Balance', logo: '⚪', description: 'สบายสุด' },
                { name: 'Converse', logo: '🎯', description: 'เท่ชิค' }
            ]
        },
        large: {
            sizes: [13.5, 14, 14.5, 15, 16],
            brands: [
                { name: 'Nike', logo: '👟', description: 'ไซส์ใหญ่' },
                { name: 'Adidas', logo: '👟', description: 'ชายโตขนาดใหญ่' },
                { name: 'Timberland', logo: '🥾', description: 'สูท คุณภาพดี' }
            ]
        }
    },
    uk: {
        small: {
            sizes: [2, 3, 4, 5, 6, 7],
            brands: [
                { name: 'Nike', logo: '👟', description: 'สำหรับเด็ก' },
                { name: 'Clarks', logo: '👶', description: 'ยี่ห้อเด็ก' }
            ]
        },
        medium: {
            sizes: [7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12],
            brands: [
                { name: 'Nike', logo: '👟', description: 'สีสันสวย' },
                { name: 'Adidas', logo: '👟', description: 'คลาสสิกไม่มีตายสด' },
                { name: 'Dr. Martens', logo: '👞', description: 'บิ๊ก ลึกลับ' },
                { name: 'Clarks', logo: '🎩', description: 'สบายเท้า' }
            ]
        },
        large: {
            sizes: [12.5, 13, 13.5, 14, 15],
            brands: [
                { name: 'Nike', logo: '👟', description: 'ไซส์ใหญ่' },
                { name: 'Dr. Martens', logo: '👞', description: 'ขนาดใหญ่พิเศษ' }
            ]
        }
    }
};

function getShoeCategory(size) {
    if (size < 25) return 'small';
    if (size < 43) return 'medium';
    return 'large';
}

function getRecommendations(euSize, standard) {
    const stdKey = standard.toLowerCase();
    const category = getShoeCategory(euSize);
    
    if (shoeRecommendations[stdKey] && shoeRecommendations[stdKey][category]) {
        return shoeRecommendations[stdKey][category].brands;
    }
    
    return shoeRecommendations.eu[category].brands;
}

function initThreeJS() {
    const container = document.getElementById('canvas-container');
    
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf9f9f9);
    
    camera = new THREE.PerspectiveCamera(
        75,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(0, 10, 30);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    
    // แสงสว่าง
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(10, 20, 10);
    light.castShadow = true;
    light.shadow.mapSize.width = 2048;
    light.shadow.mapSize.height = 2048;
    scene.add(light);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    animate();
}

function createShoe(width, length, height) {
    // ลบโมเดลเก่า
    scene.children.forEach(child => {
        if (child instanceof THREE.Mesh) {
            scene.remove(child);
        }
    });
    
    const group = new THREE.Group();
    
    // ส่วนฐานรองเท้า (เท้า)
    const footGeo = new THREE.BoxGeometry(width * 0.9, height * 0.3, length * 0.8);
    const footMaterial = new THREE.MeshStandardMaterial({
        color: 0xd32f2f,
        metalness: 0.1,
        roughness: 0.7
    });
    const foot = new THREE.Mesh(footGeo, footMaterial);
    foot.position.z = 0;
    foot.castShadow = true;
    foot.receiveShadow = true;
    group.add(foot);
    
    // ส่วนข้างบนรองเท้า (collar)
    const collarGeo = new THREE.CylinderGeometry(width * 0.4, width * 0.45, height * 0.6, 16);
    const collarMaterial = new THREE.MeshStandardMaterial({
        color: 0xc62828,
        metalness: 0.05,
        roughness: 0.8
    });
    const collar = new THREE.Mesh(collarGeo, collarMaterial);
    collar.position.y = height * 0.3;
    collar.position.z = length * 0.15;
    collar.castShadow = true;
    collar.receiveShadow = true;
    group.add(collar);
    
    // ส่วนยอดรองเท้า (toe)
    const toeGeo = new THREE.SphereGeometry(width * 0.35, 16, 16);
    const toeMaterial = new THREE.MeshStandardMaterial({
        color: 0xb71c1c,
        metalness: 0.05,
        roughness: 0.75
    });
    const toe = new THREE.Mesh(toeGeo, toeMaterial);
    toe.scale.set(1, 0.6, 1.3);
    toe.position.z = length * 0.4;
    toe.position.y = height * 0.15;
    toe.castShadow = true;
    toe.receiveShadow = true;
    group.add(toe);
    
    // พื้นรองเท้า (sole)
    const soleGeo = new THREE.BoxGeometry(width * 0.85, 0.8, length * 0.75);
    const soleMaterial = new THREE.MeshStandardMaterial({
        color: 0x212121,
        metalness: 0.2,
        roughness: 0.9
    });
    const sole = new THREE.Mesh(soleGeo, soleMaterial);
    sole.position.y = -height * 0.2;
    sole.position.z = 0;
    sole.castShadow = true;
    sole.receiveShadow = true;
    group.add(sole);
    
    // เชือกผูก (laces)
    const lacePoints = [];
    for (let i = 0; i <= 10; i++) {
        lacePoints.push(new THREE.Vector3(0, height * 0.2 + i * 0.5, length * 0.1 + Math.sin(i * 0.5) * 0.5));
    }
    const laceCurve = new THREE.CatmullRomCurve3(lacePoints);
    const laceGeo = new THREE.TubeGeometry(laceCurve, 10, 0.2, 8);
    const laceMaterial = new THREE.MeshStandardMaterial({
        color: 0x000000,
        metalness: 0,
        roughness: 0.9
    });
    const lace = new THREE.Mesh(laceGeo, laceMaterial);
    lace.castShadow = true;
    group.add(lace);
    
    // โลโก้/ตราสัญลักษณ์ (stripes)
    const stripeGeo = new THREE.PlaneGeometry(width * 0.15, height * 0.5);
    const stripeMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0,
        roughness: 0.8,
        emissive: 0xffffff,
        emissiveIntensity: 0.1
    });
    const stripe = new THREE.Mesh(stripeGeo, stripeMaterial);
    stripe.position.set(-width * 0.3, height * 0.2, length * 0.2);
    stripe.rotation.y = 0.2;
    stripe.castShadow = true;
    group.add(stripe);
    
    scene.add(group);
    group.position.y = 5;
    
    return group;
}

function generateShoe() {
    const width = parseFloat(document.getElementById('width').value);
    const length = parseFloat(document.getElementById('length').value);
    const height = parseFloat(document.getElementById('height').value);
    
    if (!width || !length || !height) {
        alert('กรุณาใส่ข้อมูลให้ครบทั้ง 3 ค่า');
        return;
    }
    
    if (width <= 0 || length <= 0 || height <= 0) {
        alert('กรุณาใส่ค่าที่มากกว่า 0');
        return;
    }
    
    if (!scene) {
        initThreeJS();
    }
    
    createShoe(width, length, height);
    updateShoeInfo(width, length, height);
}

function convertShoeSize(lengthCm, standard) {
    const euSize = Math.round(lengthCm * 1.5 + 10);
    const usSize = (euSize - 31.5) / 1.5;
    const ukSize = euSize - 32;
    
    const sizes = {
        eu: euSize,
        us: usSize.toFixed(1),
        uk: ukSize.toFixed(1)
    };
    
    return sizes;
}

function updateShoeInfo(width, length, height) {
    const volume = (width * length * height / 1000).toFixed(2);
    const standard = document.getElementById('standard').value;
    const sizes = convertShoeSize(length, standard);
    const euSize = Math.round(length * 1.5 + 10);
    const recommendations = getRecommendations(euSize, standard);
    
    let brandHTML = '<div class="brand-recommendations">';
    recommendations.forEach(brand => {
        brandHTML += `
            <div class="brand-card">
                <span class="brand-logo">${brand.logo}</span>
                <div class="brand-info">
                    <h4>${brand.name}</h4>
                    <p>${brand.description}</p>
                </div>
            </div>
        `;
    });
    brandHTML += '</div>';
    
    document.getElementById('shoe-info').innerHTML = `
        <h2>✨ ข้อมูลรองเท้าของคุณ ✨</h2>
        <p><strong>กว้าง:</strong> ${width} ซม. | <strong>ยาว:</strong> ${length} ซม. | <strong>สูง:</strong> ${height} ซม.</p>
        <p><strong>ปริมาตร:</strong> ${volume} ลิตร</p>
        <hr>
        <p><strong>ขนาดรองเท้า (สากล)</strong></p>
        <div class="size-display">
            <div class="size-item">
                <strong>EU</strong>
                <span>${sizes.eu}</span>
            </div>
            <div class="size-item">
                <strong>US</strong>
                <span>${sizes.us}</span>
            </div>
            <div class="size-item">
                <strong>UK</strong>
                <span>${sizes.uk}</span>
            </div>
        </div>
        <hr>
        <p><strong>🏆 ยี่ห้อแนะนำ</strong></p>
        ${brandHTML}
    `;
}

function animate() {
    requestAnimationFrame(animate);
    
    scene.children.forEach(child => {
        if (child instanceof THREE.Group) {
            child.rotation.y += 0.005;
        }
    });
    
    renderer.render(scene, camera);
}

function resetForm() {
    // ล้างค่า input
    document.getElementById('width').value = '';
    document.getElementById('length').value = '';
    document.getElementById('height').value = '';
    document.getElementById('standard').value = 'eu';
    
    // ล้าง canvas
    const container = document.getElementById('canvas-container');
    container.innerHTML = '';
    
    // ล้างข้อมูลรองเท้า
    document.getElementById('shoe-info').innerHTML = '';
    
    // reset scene
    if (scene) {
        scene.children.forEach(child => {
            if (child instanceof THREE.Mesh || child instanceof THREE.Group) {
                scene.remove(child);
            }
        });
    }
    
    // Focus ที่ input แรก
    document.getElementById('width').focus();
}

window.addEventListener('load', initThreeJS);
window.addEventListener('resize', () => {
    const container = document.getElementById('canvas-container');
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
});
