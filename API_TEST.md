# 后台管理系统 API 测试指南

## 测试环境准备

### 1. 启动后端服务
```bash
cd E:\ad\adbackend\demo
mvn spring-boot:run
```

### 2. 初始化管理员账号
```sql
-- 在MySQL中执行
USE ad_assessment;

-- 创建管理员表（如果不存在）
CREATE TABLE IF NOT EXISTS sys_admin (
    admin_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(100) NOT NULL COMMENT '密码（MD5加密）',
    role INT DEFAULT 2 COMMENT '角色：1-超级管理员 2-普通管理员',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
);

-- 插入初始管理员
INSERT INTO sys_admin (username, password, role, create_time) 
VALUES ('admin', MD5('admin123'), 1, NOW());
```

## API 测试用例

### 测试1：管理员登录

**请求**
```bash
curl -X POST http://localhost:8080/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

**预期响应**
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "token": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    "adminId": 1,
    "username": "admin",
    "role": 1
  }
}
```

**保存token供后续测试使用**

---

### 测试2：获取管理员信息

**请求**
```bash
curl -X GET http://localhost:8080/api/admin/info \
  -H "token: YOUR_TOKEN_HERE"
```

**预期响应**
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "adminId": 1,
    "username": "admin",
    "role": 1,
    "createTime": "2024-01-01T00:00:00"
  }
}
```

---

### 测试3：获取统计总览

**请求**
```bash
curl -X GET http://localhost:8080/api/admin/stats/overview \
  -H "token: YOUR_TOKEN_HERE"
```

**预期响应**
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "userCount": 100,
    "testCount": 500,
    "avgScore": 25.5,
    "todayTestCount": 10
  }
}
```

---

### 测试4：获取年龄段分布

**请求**
```bash
curl -X GET http://localhost:8080/api/admin/stats/age-distribution \
  -H "token: YOUR_TOKEN_HERE"
```

**预期响应**
```json
{
  "code": 200,
  "msg": "success",
  "data": [
    {
      "ageGroup": "50岁以下",
      "count": 20,
      "avgScore": 28.5
    },
    {
      "ageGroup": "50-59岁",
      "count": 30,
      "avgScore": 26.3
    }
  ]
}
```

---

### 测试5：获取量表列表

**请求**
```bash
curl -X GET http://localhost:8080/api/admin/questions/scales \
  -H "token: YOUR_TOKEN_HERE"
```

**预期响应**
```json
{
  "code": 200,
  "msg": "success",
  "data": [
    {
      "scaleId": 1,
      "scaleName": "MMSE量表",
      "description": "简易精神状态检查量表"
    }
  ]
}
```

---

### 测试6：获取题目列表（分页）

**请求**
```bash
curl -X GET "http://localhost:8080/api/admin/questions?page=1&size=10" \
  -H "token: YOUR_TOKEN_HERE"
```

**预期响应**
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "records": [
      {
        "questionId": 1,
        "scaleId": 1,
        "questionText": "今天是几号？",
        "questionOrder": 1,
        "imageUrl": null,
        "optionA": "正确",
        "optionB": "错误",
        "scoreA": 1,
        "scoreB": 0
      }
    ],
    "total": 30,
    "current": 1,
    "pages": 3
  }
}
```

---

### 测试7：新增题目

**请求**
```bash
curl -X POST http://localhost:8080/api/admin/questions \
  -H "Content-Type: application/json" \
  -H "token: YOUR_TOKEN_HERE" \
  -d '{
    "scaleId": 1,
    "questionText": "测试题目：请说出今天的日期",
    "questionOrder": 100,
    "imageUrl": null,
    "optionA": "完全正确",
    "scoreA": 3,
    "optionB": "部分正确",
    "scoreB": 2,
    "optionC": "不太正确",
    "scoreC": 1,
    "optionD": "完全错误",
    "scoreD": 0
  }'
```

**预期响应**
```json
{
  "code": 200,
  "msg": "添加成功",
  "data": null
}
```

---

### 测试8：更新题目

**请求**
```bash
curl -X PUT http://localhost:8080/api/admin/questions/1 \
  -H "Content-Type: application/json" \
  -H "token: YOUR_TOKEN_HERE" \
  -d '{
    "questionText": "更新后的题目内容",
    "questionOrder": 1
  }'
```

**预期响应**
```json
{
  "code": 200,
  "msg": "更新成功",
  "data": null
}
```

---

### 测试9：删除题目

**请求**
```bash
curl -X DELETE http://localhost:8080/api/admin/questions/100 \
  -H "token: YOUR_TOKEN_HERE"
```

**预期响应**
```json
{
  "code": 200,
  "msg": "删除成功",
  "data": null
}
```

---

### 测试10：获取科普列表（分页）

**请求**
```bash
curl -X GET "http://localhost:8080/api/admin/science?page=1&size=10" \
  -H "token: YOUR_TOKEN_HERE"
```

**预期响应**
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "records": [
      {
        "scienceId": 1,
        "title": "阿尔茨海默症预防知识",
        "content": "内容...",
        "imageUrl": "http://...",
        "videoUrl": null,
        "category": 1,
        "sort": 0,
        "createTime": "2024-01-01T00:00:00"
      }
    ],
    "total": 20,
    "current": 1,
    "pages": 2
  }
}
```

---

### 测试11：新增科普

**请求**
```bash
curl -X POST http://localhost:8080/api/admin/science \
  -H "Content-Type: application/json" \
  -H "token: YOUR_TOKEN_HERE" \
  -d '{
    "title": "测试科普：如何预防阿尔茨海默症",
    "content": "1. 保持健康的生活方式\n2. 多做脑力活动\n3. 保持社交活动",
    "imageUrl": "http://example.com/image.jpg",
    "videoUrl": null,
    "category": 1,
    "sort": 0
  }'
```

**预期响应**
```json
{
  "code": 200,
  "msg": "添加成功",
  "data": null
}
```

---

### 测试12：更新科普

**请求**
```bash
curl -X PUT http://localhost:8080/api/admin/science/1 \
  -H "Content-Type: application/json" \
  -H "token: YOUR_TOKEN_HERE" \
  -d '{
    "title": "更新后的标题",
    "content": "更新后的内容"
  }'
```

**预期响应**
```json
{
  "code": 200,
  "msg": "更新成功",
  "data": null
}
```

---

### 测试13：删除科普

**请求**
```bash
curl -X DELETE http://localhost:8080/api/admin/science/1 \
  -H "token: YOUR_TOKEN_HERE"
```

**预期响应**
```json
{
  "code": 200,
  "msg": "删除成功",
  "data": null
}
```

---

### 测试14：退出登录

**请求**
```bash
curl -X POST http://localhost:8080/api/admin/logout \
  -H "token: YOUR_TOKEN_HERE"
```

**预期响应**
```json
{
  "code": 200,
  "msg": "退出成功",
  "data": null
}
```

---

## 错误场景测试

### 测试15：未登录访问

**请求**
```bash
curl -X GET http://localhost:8080/api/admin/stats/overview
```

**预期响应**
```json
{
  "code": 401,
  "msg": "未登录，请先登录",
  "data": null
}
```

---

### 测试16：错误的用户名或密码

**请求**
```bash
curl -X POST http://localhost:8080/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "wrongpassword"
  }'
```

**预期响应**
```json
{
  "code": 500,
  "msg": "用户名或密码错误",
  "data": null
}
```

---

### 测试17：缺少必填字段

**请求**
```bash
curl -X POST http://localhost:8080/api/admin/questions \
  -H "Content-Type: application/json" \
  -H "token: YOUR_TOKEN_HERE" \
  -d '{
    "questionText": "题目内容"
  }'
```

**预期响应**
```json
{
  "code": 500,
  "msg": "量表ID不能为空",
  "data": null
}
```

---

## 前端页面测试

### 1. 登录页面测试
1. 打开 `file:///E:/ad/adbackend/demo/admin/login.html`
2. 输入用户名：`admin`，密码：`admin123`
3. 点击登录按钮
4. 应该跳转到 `dashboard.html`

### 2. 数据统计页面测试
1. 登录后默认显示数据统计页面
2. 检查是否显示：用户总数、测试总数、平均分、今日测试数
3. 检查年龄段分布表格是否正常显示

### 3. 题库管理页面测试
1. 点击左侧菜单"题库管理"
2. 检查题目列表是否正常显示
3. 测试搜索功能
4. 测试新增题目
5. 测试编辑题目
6. 测试删除题目

### 4. 科普管理页面测试
1. 点击左侧菜单"科普管理"
2. 检查科普列表是否正常显示
3. 测试搜索功能
4. 测试新增科普
5. 测试编辑科普
6. 测试删除科普

### 5. 退出登录测试
1. 点击"退出登录"按钮
2. 应该跳转回登录页面
3. 尝试直接访问 `dashboard.html`，应该自动跳转到登录页面

---

## 测试检查清单

- [ ] 管理员登录成功
- [ ] Token验证正常
- [ ] 数据统计接口正常
- [ ] 年龄段分布接口正常
- [ ] 题目列表查询正常
- [ ] 题目新增功能正常
- [ ] 题目编辑功能正常
- [ ] 题目删除功能正常
- [ ] 科普列表查询正常
- [ ] 科普新增功能正常
- [ ] 科普编辑功能正常
- [ ] 科普删除功能正常
- [ ] 分页功能正常
- [ ] 搜索功能正常
- [ ] 退出登录正常
- [ ] 未登录拦截正常
- [ ] 前端页面显示正常
- [ ] 前端交互功能正常

---

## 注意事项

1. 测试前确保后端服务已启动
2. 测试前确保数据库已初始化
3. 测试前确保Redis服务已启动
4. 每次测试需要替换 `YOUR_TOKEN_HERE` 为实际的token
5. 删除操作会真实删除数据，请谨慎测试
6. 建议在测试环境进行测试，不要在生产环境测试

