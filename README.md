<<<<<<< HEAD
# 后台管理系统使用文档

## 一、系统概述

阿尔茨海默症评估系统后台管理平台，用于管理测评题库、科普内容和查看用户统计数据。

## 二、功能模块

### 1. 数据统计
- **总览统计**：用户总数、测试总数、平均分、今日测试数
- **年龄段分布**：不同年龄段的测试人数和平均分
- **量表使用分布**：各量表的使用情况
- **测试趋势**：最近7天的测试趋势
- **评估等级分布**：各评估等级的人数分布

### 2. 题库管理
- **查看题目**：分页展示所有题目
- **筛选搜索**：按量表筛选、关键词搜索
- **新增题目**：添加新的测评题目
- **编辑题目**：修改题目内容、选项、分数
- **删除题目**：删除不需要的题目

### 3. 科普管理
- **查看科普**：分页展示所有科普内容
- **搜索科普**：关键词搜索
- **新增科普**：添加新的科普文章
- **编辑科普**：修改科普内容
- **删除科普**：删除科普文章

## 三、快速开始

### 1. 初始化数据库

执行以下SQL脚本初始化管理员账号：

```sql
-- 执行 database/init_admin.sql
INSERT INTO sys_admin (username, password, role, create_time) 
VALUES ('admin', MD5('admin123'), 1, NOW());
```

### 2. 启动后端服务

```bash
cd E:\ad\adbackend\demo
mvn spring-boot:run
```

### 3. 访问管理后台

打开浏览器访问：`file:///E:/ad/adbackend/demo/admin/login.html`

默认账号：
- 用户名：`admin`
- 密码：`admin123`

## 四、API接口文档

### 4.1 管理员认证

#### 登录
```
POST /api/admin/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}

响应：
{
  "code": 200,
  "msg": "success",
  "data": {
    "token": "xxx",
    "adminId": 1,
    "username": "admin",
    "role": 1
  }
}
```

#### 获取管理员信息
```
GET /api/admin/info
Headers: token: xxx

响应：
{
  "code": 200,
  "data": {
    "adminId": 1,
    "username": "admin",
    "role": 1
  }
}
```

#### 退出登录
```
POST /api/admin/logout
Headers: token: xxx
```

### 4.2 数据统计

#### 总览统计
```
GET /api/admin/stats/overview
Headers: token: xxx

响应：
{
  "code": 200,
  "data": {
    "userCount": 100,
    "testCount": 500,
    "avgScore": 25.5,
    "todayTestCount": 10
  }
}
```

#### 年龄段分布
```
GET /api/admin/stats/age-distribution
Headers: token: xxx

响应：
{
  "code": 200,
  "data": [
    {
      "ageGroup": "50-59岁",
      "count": 50,
      "avgScore": 26.5
    }
  ]
}
```

#### 量表使用分布
```
GET /api/admin/stats/scale-distribution
Headers: token: xxx
```

#### 测试趋势
```
GET /api/admin/stats/trend?days=7
Headers: token: xxx
```

#### 评估等级分布
```
GET /api/admin/stats/level-distribution
Headers: token: xxx
```

### 4.3 题库管理

#### 获取量表列表
```
GET /api/admin/questions/scales
Headers: token: xxx
```

#### 获取题目列表（分页）
```
GET /api/admin/questions?page=1&size=10&scaleId=1&keyword=记忆
Headers: token: xxx

响应：
{
  "code": 200,
  "data": {
    "records": [...],
    "total": 100,
    "current": 1,
    "pages": 10
  }
}
```

#### 获取题目详情
```
GET /api/admin/questions/{id}
Headers: token: xxx
```

#### 新增题目
```
POST /api/admin/questions
Headers: token: xxx
Content-Type: application/json

{
  "scaleId": 1,
  "questionText": "题目内容",
  "questionOrder": 1,
  "imageUrl": "http://...",
  "optionA": "选项A",
  "scoreA": 0,
  "optionB": "选项B",
  "scoreB": 1,
  "optionC": "选项C",
  "scoreC": 2,
  "optionD": "选项D",
  "scoreD": 3
}
```

#### 更新题目
```
PUT /api/admin/questions/{id}
Headers: token: xxx
Content-Type: application/json

{
  "questionText": "更新后的题目内容",
  ...
}
```

#### 删除题目
```
DELETE /api/admin/questions/{id}
Headers: token: xxx
```

#### 批量删除题目
```
DELETE /api/admin/questions/batch
Headers: token: xxx
Content-Type: application/json

[1, 2, 3]
```

### 4.4 科普管理

#### 获取科普列表（分页）
```
GET /api/admin/science?page=1&size=10&keyword=预防
Headers: token: xxx

响应：
{
  "code": 200,
  "data": {
    "records": [...],
    "total": 50,
    "current": 1,
    "pages": 5
  }
}
```

#### 获取科普详情
```
GET /api/admin/science/{id}
Headers: token: xxx
```

#### 新增科普
```
POST /api/admin/science
Headers: token: xxx
Content-Type: application/json

{
  "title": "科普标题",
  "content": "科普内容",
  "imageUrl": "http://...",
  "videoUrl": "http://...",
  "category": 1,
  "sort": 0
}
```

#### 更新科普
```
PUT /api/admin/science/{id}
Headers: token: xxx
Content-Type: application/json

{
  "title": "更新后的标题",
  ...
}
```

#### 删除科普
```
DELETE /api/admin/science/{id}
Headers: token: xxx
```

## 五、数据库表结构

### sys_admin（管理员表）
```sql
CREATE TABLE sys_admin (
    admin_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(100) NOT NULL COMMENT '密码（MD5加密）',
    role INT DEFAULT 2 COMMENT '角色：1-超级管理员 2-普通管理员',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
);
```

## 六、注意事项

1. **安全性**
   - 首次部署后请立即修改默认管理员密码
   - Token有效期为2小时，过期需重新登录
   - 建议在生产环境使用HTTPS

2. **权限管理**
   - 所有管理接口都需要token验证
   - 未登录或token过期会自动跳转到登录页

3. **数据备份**
   - 定期备份数据库
   - 删除操作不可恢复，请谨慎操作

4. **性能优化**
   - 大量数据时建议使用分页查询
   - 图片和视频建议使用CDN存储

## 七、常见问题

### Q1: 忘记管理员密码怎么办？
A: 直接在数据库中执行：
```sql
UPDATE sys_admin SET password = MD5('新密码') WHERE username = 'admin';
```

### Q2: 如何添加新的管理员？
A: 在数据库中执行：
```sql
INSERT INTO sys_admin (username, password, role, create_time) 
VALUES ('新用户名', MD5('密码'), 2, NOW());
```

### Q3: 如何修改Token过期时间？
A: 修改 `AdminController.java` 和 `AdminInterceptor.java` 中的过期时间设置。

### Q4: 前端页面无法访问后端接口？
A: 检查：
- 后端服务是否启动（端口8080）
- CORS跨域配置是否正确
- 浏览器控制台是否有错误信息

## 八、技术栈

- **后端**：Spring Boot 3.x + MyBatis-Plus + Redis
- **前端**：原生HTML + CSS + JavaScript
- **数据库**：MySQL 8.0
- **缓存**：Redis

## 九、联系方式

如有问题，请联系技术支持。

=======
# System-WeChat
>>>>>>> 198d3653c199a2ff853b25f8d853eee10fad5740
