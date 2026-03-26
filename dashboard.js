const API_BASE = 'http://192.168.1.5:8081/api/admin';
let currentPage = 1;
let currentScalePage = 1;

// 检查登录状态
function checkLogin() {
    const token = localStorage.getItem('adminToken');
    if (!token) {
        window.location.href = 'login.html';
        return false;
    }
    
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    document.getElementById('adminUsername').textContent = adminInfo.username || '管理员';
    return true;
}

// 退出登录
async function logout() {
    try {
        await fetchAPI('/logout', 'POST');
    } catch (error) {
        console.error('退出登录失败:', error);
    }
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminInfo');
    window.location.href = 'login.html';
}

// 封装API请求
async function fetchAPI(url, method = 'GET', body = null) {
    const token = localStorage.getItem('adminToken');
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            'token': token
        }
    };
    
    if (body) {
        options.body = JSON.stringify(body);
    }
    
    const response = await fetch(API_BASE + url, options);
    const result = await response.json();
    
    if (result.code === 401 || result.msg === '未登录' || result.msg === '登录已过期，请重新登录') {
        alert('登录已过期，请重新登录');
        logout();
        return null;
    }
    
    return result;
}

// 页面切换
document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', function() {
        const page = this.dataset.page;
        
        // 更新菜单状态
        document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
        this.classList.add('active');
        
        // 更新内容区域
        document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
        document.getElementById(page).classList.add('active');
        
        // 更新页面标题
        const titles = {
            'dashboard': { title: '数据统计', desc: '查看系统整体数据和用户统计' },
            'questions': { title: '题库管理', desc: '管理测评题目和量表' },
            'science': { title: '科普管理', desc: '管理科普知识内容' },
            'admins': { title: '管理员管理', desc: '管理系统管理员账号' }
        };
        
        document.getElementById('pageTitle').textContent = titles[page].title;
        document.getElementById('pageDesc').textContent = titles[page].desc;
        
        // 加载对应页面数据
        if (page === 'dashboard') {
            loadDashboard();
        } else if (page === 'questions') {
            loadQuestions();
            loadScales();
        } else if (page === 'science') {
            loadScience();
        } else if (page === 'admins') {
            loadAdmins();
        }
    });
});

// ==================== 数据统计 ====================

async function loadDashboard() {
    try {
        // 加载总览数据
        const overview = await fetchAPI('/stats/overview');
        if (overview && overview.code === 200) {
            document.getElementById('userCount').textContent = overview.data.userCount;
            document.getElementById('testCount').textContent = overview.data.testCount;
            document.getElementById('avgScore').textContent = overview.data.avgScore;
            document.getElementById('todayTestCount').textContent = overview.data.todayTestCount;
        }
        
        // 加载年龄分布
        const ageDistribution = await fetchAPI('/stats/age-distribution');
        if (ageDistribution && ageDistribution.code === 200) {
            const tbody = document.querySelector('#ageDistributionTable tbody');
            tbody.innerHTML = '';
            
            ageDistribution.data.forEach(item => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${item.ageGroup}</td>
                    <td>${item.count}</td>
                    <td>${item.avgScore}</td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch (error) {
        console.error('加载统计数据失败:', error);
    }
}

// ==================== 题库管理 ====================

async function loadScales() {
    try {
        const result = await fetchAPI('/questions/scales');
        if (result && result.code === 200) {
            const scaleFilter = document.getElementById('scaleFilter');
            const questionScaleId = document.getElementById('questionScaleId');
            
            scaleFilter.innerHTML = '<option value="">全部量表</option>';
            questionScaleId.innerHTML = '<option value="">请选择量表</option>';
            
            result.data.forEach(scale => {
                scaleFilter.innerHTML += `<option value="${scale.scaleId}">${scale.scaleName}</option>`;
                questionScaleId.innerHTML += `<option value="${scale.scaleId}">${scale.scaleName}</option>`;
            });
        }
    } catch (error) {
        console.error('加载量表列表失败:', error);
    }
}

async function loadQuestions(page = 1) {
    try {
        const scaleId = document.getElementById('scaleFilter').value;
        const keyword = document.getElementById('questionKeyword').value;
        
        let url = `/questions?page=${page}&size=10`;
        if (scaleId) url += `&scaleId=${scaleId}`;
        if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
        
        const result = await fetchAPI(url);
        if (result && result.code === 200) {
            const tbody = document.querySelector('#questionsTable tbody');
            tbody.innerHTML = '';
            
            if (result.data.records.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #999;">暂无数据</td></tr>';
            } else {
                result.data.records.forEach(question => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${question.questionId}</td>
                        <td>量表${question.scaleId}</td>
                        <td>${question.questionContent}</td>
                        <td>${question.sort}</td>
                        <td>
                            <button class="btn btn-warning" onclick="editQuestion(${question.questionId})">编辑</button>
                            <button class="btn btn-danger" onclick="deleteQuestion(${question.questionId})">删除</button>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
            }
            
            // 更新分页
            updatePagination('questionPagination', result.data.current, result.data.pages, loadQuestions);
        }
    } catch (error) {
        console.error('加载题目列表失败:', error);
    }
}

function searchQuestions() {
    loadQuestions(1);
}

function showAddQuestionModal() {
    document.getElementById('questionModalTitle').textContent = '新增题目';
    document.getElementById('questionForm').reset();
    document.getElementById('questionId').value = '';
    document.getElementById('questionModal').classList.add('show');
}

async function editQuestion(id) {
    try {
        const result = await fetchAPI(`/questions/${id}`);
        if (result && result.code === 200) {
            const question = result.data;
            document.getElementById('questionModalTitle').textContent = '编辑题目';
            document.getElementById('questionId').value = question.questionId;
            document.getElementById('questionScaleId').value = question.scaleId;
            document.getElementById('questionText').value = question.questionContent;
            document.getElementById('questionOrder').value = question.sort;
            document.getElementById('questionImageUrl').value = question.validationRule || '';
            document.getElementById('optionA').value = '';
            document.getElementById('scoreA').value = question.score || 1;
            document.getElementById('optionB').value = '';
            document.getElementById('scoreB').value = 0;
            document.getElementById('optionC').value = '';
            document.getElementById('scoreC').value = 0;
            document.getElementById('optionD').value = '';
            document.getElementById('scoreD').value = 0;
            document.getElementById('questionModal').classList.add('show');
        }
    } catch (error) {
        console.error('加载题目详情失败:', error);
    }
}

async function deleteQuestion(id) {
    if (!confirm('确定要删除这道题目吗？')) return;
    
    try {
        const result = await fetchAPI(`/questions/${id}`, 'DELETE');
        if (result && result.code === 200) {
            alert('删除成功');
            loadQuestions(currentPage);
        } else {
            alert(result.msg || '删除失败');
        }
    } catch (error) {
        console.error('删除题目失败:', error);
        alert('删除失败');
    }
}

function closeQuestionModal() {
    document.getElementById('questionModal').classList.remove('show');
}

document.getElementById('questionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('questionId').value;
    const data = {
        scaleId: parseInt(document.getElementById('questionScaleId').value),
        questionContent: document.getElementById('questionText').value,
        questionType: 1,
        answerType: 'option',
        correctAnswer: document.getElementById('optionA').value || '',
        score: parseInt(document.getElementById('scoreA').value) || 1,
        dimension: '认知能力',
        sort: parseInt(document.getElementById('questionOrder').value),
        isDynamic: 0,
        validationRule: document.getElementById('questionImageUrl').value || null
    };
    
    try {
        let result;
        if (id) {
            result = await fetchAPI(`/questions/${id}`, 'PUT', data);
        } else {
            result = await fetchAPI('/questions', 'POST', data);
        }
        
        if (result && result.code === 200) {
            alert(id ? '更新成功' : '添加成功');
            closeQuestionModal();
            loadQuestions(currentPage);
        } else {
            alert(result.msg || '操作失败');
        }
    } catch (error) {
        console.error('保存题目失败:', error);
        alert('操作失败');
    }
});

// ==================== 科普管理 ====================

async function loadScience(page = 1) {
    try {
        const keyword = document.getElementById('scienceKeyword').value;
        
        let url = `/science?page=${page}&size=10`;
        if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
        
        const result = await fetchAPI(url);
        if (result && result.code === 200) {
            const tbody = document.querySelector('#scienceTable tbody');
            tbody.innerHTML = '';
            
            if (result.data.records.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #999;">暂无数据</td></tr>';
            } else {
                result.data.records.forEach(science => {
                    const categoryMap = { 1: '预防知识', 2: '症状识别', 3: '护理指南', 4: '其他' };
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${science.scienceId}</td>
                        <td>${science.title}</td>
                        <td>${categoryMap[science.category] || '其他'}</td>
                        <td>${science.sort}</td>
                        <td>${science.createTime}</td>
                        <td>
                            <button class="btn btn-warning" onclick="editScience(${science.scienceId})">编辑</button>
                            <button class="btn btn-danger" onclick="deleteScience(${science.scienceId})">删除</button>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
            }
            
            // 更新分页
            updatePagination('sciencePagination', result.data.current, result.data.pages, loadScience);
        }
    } catch (error) {
        console.error('加载科普列表失败:', error);
    }
}

function searchScience() {
    loadScience(1);
}

function showAddScienceModal() {
    document.getElementById('scienceModalTitle').textContent = '新增科普';
    document.getElementById('scienceForm').reset();
    document.getElementById('scienceId').value = '';
    document.getElementById('scienceModal').classList.add('show');
}

async function editScience(id) {
    try {
        const result = await fetchAPI(`/science/${id}`);
        if (result && result.code === 200) {
            const science = result.data;
            document.getElementById('scienceModalTitle').textContent = '编辑科普';
            document.getElementById('scienceId').value = science.scienceId;
            document.getElementById('scienceTitle').value = science.title;
            document.getElementById('scienceContent').value = science.content;
            document.getElementById('scienceImageUrl').value = science.imageUrl || '';
            document.getElementById('scienceVideoUrl').value = science.videoUrl || '';
            document.getElementById('scienceCategory').value = science.category;
            document.getElementById('scienceSort').value = science.sort;
            document.getElementById('scienceModal').classList.add('show');
        }
    } catch (error) {
        console.error('加载科普详情失败:', error);
    }
}

async function deleteScience(id) {
    if (!confirm('确定要删除这条科普内容吗？')) return;
    
    try {
        const result = await fetchAPI(`/science/${id}`, 'DELETE');
        if (result && result.code === 200) {
            alert('删除成功');
            loadScience(currentScalePage);
        } else {
            alert(result.msg || '删除失败');
        }
    } catch (error) {
        console.error('删除科普失败:', error);
        alert('删除失败');
    }
}

function closeScienceModal() {
    document.getElementById('scienceModal').classList.remove('show');
}

document.getElementById('scienceForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('scienceId').value;
    const data = {
        title: document.getElementById('scienceTitle').value,
        content: document.getElementById('scienceContent').value,
        imageUrl: document.getElementById('scienceImageUrl').value || null,
        videoUrl: document.getElementById('scienceVideoUrl').value || null,
        category: parseInt(document.getElementById('scienceCategory').value),
        sort: parseInt(document.getElementById('scienceSort').value)
    };
    
    try {
        let result;
        if (id) {
            result = await fetchAPI(`/science/${id}`, 'PUT', data);
        } else {
            result = await fetchAPI('/science', 'POST', data);
        }
        
        if (result && result.code === 200) {
            alert(id ? '更新成功' : '添加成功');
            closeScienceModal();
            loadScience(currentScalePage);
        } else {
            alert(result.msg || '操作失败');
        }
    } catch (error) {
        console.error('保存科普失败:', error);
        alert('操作失败');
    }
});

// ==================== 分页 ====================

function updatePagination(containerId, current, total, loadFunc) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    if (total <= 1) return;
    
    // 上一页
    if (current > 1) {
        const prevBtn = document.createElement('button');
        prevBtn.textContent = '上一页';
        prevBtn.onclick = () => loadFunc(current - 1);
        container.appendChild(prevBtn);
    }
    
    // 页码
    for (let i = 1; i <= total; i++) {
        if (i === 1 || i === total || (i >= current - 2 && i <= current + 2)) {
            const pageBtn = document.createElement('button');
            pageBtn.textContent = i;
            pageBtn.className = i === current ? 'active' : '';
            pageBtn.onclick = () => loadFunc(i);
            container.appendChild(pageBtn);
        } else if (i === current - 3 || i === current + 3) {
            const dots = document.createElement('span');
            dots.textContent = '...';
            dots.style.padding = '8px';
            container.appendChild(dots);
        }
    }
    
    // 下一页
    if (current < total) {
        const nextBtn = document.createElement('button');
        nextBtn.textContent = '下一页';
        nextBtn.onclick = () => loadFunc(current + 1);
        container.appendChild(nextBtn);
    }
}

// 初始化
if (checkLogin()) {
    loadDashboard();
}

// ==================== 管理员管理 ====================

let currentAdminPage = 1;

async function loadAdmins(page = 1) {
    try {
        const keyword = document.getElementById('adminKeyword').value;
        
        let url = `/admins?page=${page}&size=10`;
        if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
        
        const result = await fetchAPI(url);
        if (result && result.code === 200) {
            const tbody = document.querySelector('#adminsTable tbody');
            tbody.innerHTML = '';
            
            if (result.data.records.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #999;">暂无数据</td></tr>';
            } else {
                result.data.records.forEach(admin => {
                    const roleMap = { 1: '超级管理员', 2: '普通管理员' };
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${admin.adminId}</td>
                        <td>${admin.username}</td>
                        <td><span style="color: ${admin.role === 1 ? '#e74c3c' : '#3498db'};">${roleMap[admin.role]}</span></td>
                        <td>${admin.createTime}</td>
                        <td>
                            <button class="btn btn-warning" onclick="editAdmin(${admin.adminId})">编辑</button>
                            <button class="btn btn-danger" onclick="deleteAdmin(${admin.adminId})" ${admin.adminId === 1 ? 'disabled' : ''}>删除</button>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
            }
            
            currentAdminPage = page;
            updatePagination('adminPagination', result.data.current, result.data.pages, loadAdmins);
        }
    } catch (error) {
        console.error('加载管理员列表失败:', error);
    }
}

function searchAdmins() {
    loadAdmins(1);
}

function showAddAdminModal() {
    document.getElementById('adminModalTitle').textContent = '新增管理员';
    document.getElementById('adminForm').reset();
    document.getElementById('adminId').value = '';
    document.getElementById('adminPasswordInput').required = true;
    document.getElementById('adminModal').classList.add('show');
}

async function editAdmin(id) {
    try {
        const result = await fetchAPI(`/admins/${id}`);
        if (result && result.code === 200) {
            const admin = result.data;
            document.getElementById('adminModalTitle').textContent = '编辑管理员';
            document.getElementById('adminId').value = admin.adminId;
            document.getElementById('adminUsernameInput').value = admin.username;
            document.getElementById('adminPasswordInput').value = '';
            document.getElementById('adminPasswordInput').required = false;
            document.getElementById('adminRoleInput').value = admin.role;
            document.getElementById('adminModal').classList.add('show');
        }
    } catch (error) {
        console.error('加载管理员详情失败:', error);
    }
}

async function deleteAdmin(id) {
    if (id === 1) {
        alert('不能删除默认管理员账号');
        return;
    }
    
    if (!confirm('确定要删除这个管理员吗？')) return;
    
    try {
        const result = await fetchAPI(`/admins/${id}`, 'DELETE');
        if (result && result.code === 200) {
            alert('删除成功');
            loadAdmins(currentAdminPage);
        } else {
            alert(result.msg || '删除失败');
        }
    } catch (error) {
        console.error('删除管理员失败:', error);
        alert('删除失败');
    }
}

function closeAdminModal() {
    document.getElementById('adminModal').classList.remove('show');
}

document.getElementById('adminForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('adminId').value;
    const data = {
        username: document.getElementById('adminUsernameInput').value,
        password: document.getElementById('adminPasswordInput').value,
        role: parseInt(document.getElementById('adminRoleInput').value)
    };
    
    // 编辑时如果密码为空，不传密码字段
    if (id && !data.password) {
        delete data.password;
    }
    
    try {
        let result;
        if (id) {
            result = await fetchAPI(`/admins/${id}`, 'PUT', data);
        } else {
            result = await fetchAPI('/admins', 'POST', data);
        }
        
        if (result && result.code === 200) {
            alert(id ? '更新成功' : '添加成功');
            closeAdminModal();
            loadAdmins(currentAdminPage);
        } else {
            alert(result.msg || '操作失败');
        }
    } catch (error) {
        console.error('保存管理员失败:', error);
        alert('操作失败');
    }
});

