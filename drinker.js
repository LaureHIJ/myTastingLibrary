const aromaWheel = {
    "과실류": ["레몬", "라임", "자몽", "청사과", "배", "복숭아", "살구", "딸기", "라즈베리", "체리", "자두", "무화과"],
    "꽃/허브": ["아카시아", "인동덩굴", "장미", "바이올렛", "민트", "딜", "말린허브"],
    "향신료": ["검은후추", "백후추", "시나몬", "정향", "아니스", "감초"],
    "오크/숙성": ["바닐라", "토스트", "버터", "삼나무", "커피", "초콜릿", "가죽", "시가박스"],
    "지구/광물": ["젖은돌", "점토", "버섯", "페트롤", "부싯돌", "피트(Peat)", "요오드"],
    "견과류": ["호두", "헤이즐넛", "아몬드", "구운견과류"]
};

const varietyPresets = {
    "와인": [
        "샤르도네 (Chardonnay)", "소비뇽 블랑 (Sauvignon Blanc)", "리슬링 (Riesling)", 
        "세밀리옹 (Semillon)", "비오니에 (Viognier)", "카베르네 소비뇽 (Cabernet Sauvignon)", 
        "피노 누아 (Pinot Noir)", "메를로 (Merlot)", "시라/시라즈 (Syrah/Shiraz)", 
        "말벡 (Malbec)", "산지오베제 (Sangiovese)", "네비올로 (Nebbiolo)", 
        "템프라니요 (Tempranillo)", "그르나슈 (Grenache)", "진판델 (Zinfandel)"
    ],
    "위스키": [
        "싱글 몰트 (Single Malt)", "블렌디드 (Blended Scotch)", "버번 (Bourbon)", 
        "라이 (Rye)", "아이리시 (Irish)", "피티드 몰트 (Peated Malt)", 
        "쉐리 캐스크 (Sherry Cask)", "버번 캐스크 (Bourbon Cask)", "테네시 (Tennessee)",
        "싱글 그레인 (Single Grain)", "블렌디드 몰트 (Blended Malt)"
    ],
    "진": [
        "런던 드라이 (London Dry)", "올드 탐 (Old Tom)", "플리머스 (Plymouth)", 
        "슬로 진 (Sloe Gin)", "보태니컬 (Botanical/New Western)", "주네버 (Genever)"
    ],
    "사케": [
        "준마이 다이긴죠 (Junmai Daiginjo)", "준마이 긴죠 (Junmai Ginjo)", 
        "준마이 (Junmai)", "다이긴죠 (Daiginjo)", "혼죠조 (Honjozo)", 
        "나마사케 (Namasake)", "니고리 (Nigori)"
    ],
    "기타": [
        "브랜디/코냑 (Cognac)", "럼 (Rum)", "데킬라 (Tequila)", "보드카 (Vodka)"
    ]
};
// 전 세계 주요 주류 생산국 (전문가용 확장 리스트)
const countries = [
    "프랑스 (France)", "이탈리아 (Italy)", "스코틀랜드 (Scotland)", "미국 (USA)", 
    "스페인 (Spain)", "칠레 (Chile)", "호주 (Australia)", "독일 (Germany)", 
    "일본 (Japan)", "아일랜드 (Ireland)", "포르투갈 (Portugal)", "아르헨티나 (Argentina)", 
    "뉴질랜드 (New Zealand)", "남아프리카 공화국 (South Africa)", "캐나다 (Canada)", 
    "오스트리아 (Austria)", "그리스 (Greece)", "한국 (Korea)", "중국 (China)", 
    "멕시코 (Mexico)", "자메이카 (Jamaica)", "쿠바 (Cuba)", "대만 (Taiwan)", "벨기에 (Belgium)"
];

// HTML의 datalist(국가)를 동적으로 채우는 함수
function setupCountryList() {
    const countryDataList = document.getElementById('countryOptions');
    if (countryDataList) {
        countryDataList.innerHTML = ''; // 기존 예시 항목 삭제
        countries.sort().forEach(c => {
            const option = document.createElement('option');
            option.value = c;
            countryDataList.appendChild(option);
        });
    }
}


let tastings = JSON.parse(localStorage.getItem('drinkLogs')) || [];
let currentEditId = null;
let selections = { nose: [], palate: [] };
let previewImg = "";

// 1. 년도 옵션 생성 (1900 ~ 금년)
const yearList = document.getElementById('yearOptions');
const currentYear = new Date().getFullYear();
for (let y = currentYear; y >= 1900; y--) {
    yearList.innerHTML += `<option value="${y}">${y}</option>`;
}
yearList.innerHTML += `<option value="NV">NV (Non-Vintage)</option>`;

// 2. 카테고리별 품종 업데이트
function updateVarietyOptions(cat) {
    const list = document.getElementById('typeOptions');
    list.innerHTML = '';
    if (varietyPresets[cat]) {
        varietyPresets[cat].forEach(v => list.innerHTML += `<option value="${v}">${v}</option>`);
    }
}

// 3. 메인 리스트 렌더링
function renderMainList() {
    const list = document.getElementById('mainList');
    const search = document.getElementById('searchInput').value.toLowerCase();
    const cate = document.getElementById('categoryFilter').value;
    const sort = document.getElementById('sortOrder').value;

    // 1. 필터링 (검색어 및 카테고리)
    let filtered = tastings.filter(t => 
        (t.ko.includes(search) || t.en.toLowerCase().includes(search) || t.type.includes(search)) && 
        (cate === 'all' || t.category === cate)
    );

    // 2. 정렬 로직 (수치 비교)
    filtered.sort((a, b) => {
        switch (sort) {
            case 'highRating': return Number(b.score) - Number(a.score);
            case 'lowRating': return Number(a.score) - Number(b.score);
            case 'priceHigh': return Number(b.price) - Number(a.price);
            case 'priceLow': return Number(a.price) - Number(b.price);
            case 'highDry': return Number(b.balance.dry) - Number(a.balance.dry);
            case 'highAcid': return Number(b.balance.acid) - Number(a.balance.acid);
            case 'highBody': return Number(b.balance.body) - Number(a.balance.body);
            case 'latest': default: return b.id - a.id; // 최신순 (생성시간 기준)
        }
    });

    // 3. 화면 렌더링
    if (filtered.length === 0) {
        list.innerHTML = `<p style="text-align:center; color:#999; margin-top:50px;">등록된 기록이 없습니다.</p>`;
        return;
    }

    list.innerHTML = filtered.map(t => `
        <div class="tasting-card" onclick="showDetail(${t.id})">
            <img src="${t.img || 'https://via.placeholder.com/70'}">
            <div class="card-info">
                <h3>${t.ko}</h3>
                <p style="font-size:12px; color:#888;">${t.year} | ${t.type}</p>
                <div style="margin-top:5px;">
                    <span style="color:var(--gold); font-weight:bold;">★ ${t.score}</span>
                    <span style="font-size:11px; color:#aaa; margin-left:10px;">₩${Number(t.price).toLocaleString()}</span>
                </div>
            </div>
            <div class="card-actions" onclick="event.stopPropagation()">
                <span class="material-icons edit-icon" onclick="editLog(${t.id})">edit</span>
                <span class="material-icons del-icon" onclick="deleteLog(${t.id})">delete</span>
            </div>
        </div>
    `).join('');
}

// 4. 상세 보기 (모든 정보 노출)
function showDetail(id) {
    const t = tastings.find(x => x.id === id);
    const body = document.getElementById('detailBody');
    body.innerHTML = `
        <img src="${t.img || ''}" class="detail-img">
        <h2>${t.ko}</h2>
        <p>${t.en}</p>
        <div class="detail-info-grid">
            <div><span class="detail-label">카테고리:</span> ${t.category}</div>
            <div><span class="detail-label">생산국가:</span> ${t.country}</div>
            <div><span class="detail-label">년도:</span> ${t.year}</div>
            <div><span class="detail-label">품종:</span> ${t.type}</div>
            <div><span class="detail-label">가격:</span> ₩${Number(t.price).toLocaleString()}</div>
            <div><span class="detail-label">평점:</span> ⭐ ${t.score}</div>
        </div>
        <div class="detail-label">밸런스 (0~100)</div>
        <p>당도: ${t.balance.dry} | 산미: ${t.balance.acid} | 탄닌: ${t.balance.tan} | 바디: ${t.balance.body}</p>
        <div class="detail-label">Nose (향)</div>
        <p>${t.nose.join(', ') || '기록 없음'}</p>
        <div class="detail-label">Palate (맛)</div>
        <p>${t.palate.join(', ') || '기록 없음'}</p>
        <div class="detail-label">총평</div>
        <p>${t.note}</p>
    `;
    document.getElementById('detailModal').classList.remove('hidden');
}

// 5. 아로마 휠 렌더링 (대분류 적용)
function renderAromas(containerId, type) {
    const cont = document.getElementById(containerId);
    cont.innerHTML = '';
    Object.entries(aromaWheel).forEach(([group, items]) => {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'aroma-group';
        groupDiv.innerHTML = `<h4>${group}</h4><div class="aroma-grid"></div>`;
        items.forEach(item => {
            const chip = document.createElement('div');
            chip.className = `chip ${selections[type].includes(item) ? 'selected' : ''}`;
            chip.innerText = item;
            chip.onclick = () => {
                const idx = selections[type].indexOf(item);
                if(idx > -1) selections[type].splice(idx, 1);
                else selections[type].push(item);
                renderAromas(containerId, type);
            };
            groupDiv.querySelector('.aroma-grid').appendChild(chip);
        });
        cont.appendChild(groupDiv);
    });
}

// 6. 저장 및 수정
document.getElementById('saveBtn').onclick = () => {
    const log = {
        id: currentEditId || Date.now(),
        category: document.getElementById('category').value,
        ko: document.getElementById('prodNameKo').value,
        en: document.getElementById('prodNameEn').value,
        country: document.getElementById('country').value,
        year: document.getElementById('prodYear').value,
        type: document.getElementById('prodType').value,
        price: document.getElementById('price').value,
        balance: {
            dry: document.getElementById('dryness').value,
            acid: document.getElementById('acidity').value,
            tan: document.getElementById('tannin').value,
            body: document.getElementById('body').value
        },
        score: document.getElementById('scoreVal').innerText,
        note: document.getElementById('finalNote').value,
        nose: selections.nose,
        palate: selections.palate,
        img: previewImg
    };

    if(currentEditId) tastings = tastings.map(t => t.id === currentEditId ? log : t);
    else tastings.push(log);
    
    localStorage.setItem('drinkLogs', JSON.stringify(tastings));
    closeModal();
    renderMainList();
};

function editLog(id) {
    const t = tastings.find(x => x.id === id);
    currentEditId = id;
    document.getElementById('modalTitle').innerText = "정보 수정하기";
    document.getElementById('saveBtn').innerText = "수정 완료";
    
    // 데이터 복원
    document.getElementById('prodNameKo').value = t.ko;
    document.getElementById('prodNameEn').value = t.en;
    document.getElementById('category').value = t.category;
    document.getElementById('country').value = t.country;
    document.getElementById('prodYear').value = t.year;
    document.getElementById('prodType').value = t.type;
    document.getElementById('price').value = t.price;
    document.getElementById('dryness').value = t.balance.dry;
    document.getElementById('acidity').value = t.balance.acid;
    document.getElementById('tannin').value = t.balance.tan;
    document.getElementById('body').value = t.balance.body;
    document.getElementById('scoreVal').innerText = t.score;
    document.getElementById('starActive').style.width = (t.score * 20) + "%";
    document.getElementById('finalNote').value = t.note;
    selections = { nose: [...t.nose], palate: [...t.palate] };
    previewImg = t.img;
    
    document.getElementById('modal').classList.remove('hidden');
    nextStep(1);
    updateVarietyOptions(t.category);
}

function deleteLog(id) {
    if(confirm('이 기록을 정말 삭제할까요?')) {
        tastings = tastings.filter(t => t.id !== id);
        localStorage.setItem('drinkLogs', JSON.stringify(tastings));
        renderMainList();
    }
}

// 초기화 코드 및 공통 함수
function nextStep(step) {
    document.querySelectorAll('.step').forEach(s => s.classList.add('hidden'));
    document.getElementById(`step${step}`).classList.remove('hidden');
    if(step === 3) renderAromas('noseContainer', 'nose');
    if(step === 4) renderAromas('palateContainer', 'palate');
}

function closeModal() { 
    document.getElementById('modal').classList.add('hidden'); 
    currentEditId = null; 
    document.getElementById('modalTitle').innerText = "1. 기본 정보";
    document.getElementById('saveBtn').innerText = "기록 완료";
}

document.getElementById('addBtn').onclick = () => { 
    currentEditId = null; 
    resetForm();
    document.getElementById('modal').classList.remove('hidden'); 
    nextStep(1); 
};

function resetForm() {
    document.querySelectorAll('.step input').forEach(i => i.value = "");
    document.getElementById('finalNote').value = "";
    selections = { nose: [], palate: [] };
    previewImg = "";
}

// 별점 관련 
const starInput = document.getElementById('starInput');
const starActive = document.getElementById('starActive');
const scoreVal = document.getElementById('scoreVal');

// 마우스 움직일 때 (미리보기)
starInput.onmousemove = (e) => {
    const rect = starInput.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    const score = (Math.max(0, Math.min(5, (x / width) * 5))).toFixed(1);
    
    starActive.style.width = (score * 20) + "%";
    scoreVal.innerText = score;
};

// 마우스가 별 영역을 벗어날 때 (수정 중이 아닐 때만 초기화하고 싶다면 추가 로직 필요)
// 현재는 마지막 마우스 위치의 점수가 scoreVal에 담깁니다.

// 클릭 시 점수 확정 (필요 시 추가)
starInput.onclick = (e) => {
    const rect = starInput.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const score = ((x / rect.width) * 5).toFixed(1);
    starActive.style.width = (score * 20) + "%";
    scoreVal.innerText = score;
};



// 사진 프리뷰
document.getElementById('imageInput').onchange = (e) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
        previewImg = ev.target.result;
        document.getElementById('imagePreview').innerHTML = `<img src="${previewImg}" style="width:50px; border-radius:5px;">`;
    };
    reader.readAsDataURL(e.target.files[0]);
};

renderMainList();
updateVarietyOptions('와인');
setupCountryList();