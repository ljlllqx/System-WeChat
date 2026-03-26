# 后台管理系统部署指南

## 一、系统要求

- Java 17+
- MySQL 8.0+
- Redis 5.0+
- Maven 3.6+

## 二、部署步骤

### 1. 数据库初始化

#### 1.1 创建管理员表
```sql
USE ad_assessment;

CREATE TABLE IF NOT EXISTS sys_admin (
    admin_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(100) NOT NULL COMMENT '密码（MD5加密）',
    role INT DEFAULT 2 COMMENT '角色：1-超级管理员 2-普通管理员',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理员表';
```

#### 1.2 插入初始管理员
```sql
-- 执行 database/init_admin.sql
INSERT INTO sys_admin (username, password, role, create_time) 
VALUES ('admin', MD5('admin123'), 1, NOW());
```

### 2. 后端部署

#### 2.1 配置文件检查
确保 `application.yml` 配置正确：
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/ad_assessment
    username: root
    password: your_password
  redis:
    host: localhost
    port: 6379
```

#### 2.2 启动后端服务
```bash
cd E:\ad\adbackend\demo
mvn clean package
java -jar target/demo-0.0.1-SNAPSHOT.jar
```

或者开发模式：
```bash
mvn spring-boot:run
```

### 3. 前端部署

#### 3.1 配置API地址
编辑 `admin/login.html` 和 `admin/dashboard.js`，确认API地址：
```javascript
const API_BASE = 'http://localhost:8080/api/admin';
```

#### 3.2 访问管理后台
- 开发环境：直接用浏览器打开 `file:///E:/ad/adbackend/demo/admin/login.html`
- 生产环境：将 `admin` 目录部署到Web服务器（如Nginx）

### 4. Nginx配置（生产环境）

```nginx
server {
    listen 80;
    server_name admin.yourdomain.com;

    # 前端静态文件
    location / {
        root /var/www/admin;
        index login.html;
        try_files $uri $uri/ /login.html;
    }

    # 后端API代理
    location /api/ {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## 三、文件结构

```
E:\ad\adbackend\demo\
├── src/
│   └── main/
│       └── java/
│           └── com/example/demo/
│               ├── controller/
│               │   ├── AdminController.java          # 管理员认证
│               │   ├── AdminQuestionController.java  # 题库管理
│               │   ├── AdminScienceController.java   # 科普管理
│               │   └── AdminStatsController.java     # 数据统计
│               ├── entity/
│               │   └── SysAdmin.java                 # 管理员实体
│               ├── mapper/
│               │   └── SysAdminMapper.java           # 管理员Mapper
│               ├── interceptor/
│               │   └── AdminInterceptor.java         # 管理员拦截器
│               └── config/
│                   └── WebConfig.java                # Web配置
├── database/
│   └── init_admin.sql                                # 初始化SQL
├── admin/
│   ├── login.html                                    # 登录页面
│   ├── dashboard.html                                # 管理主页
│   ├── dashboard.js                                  # 前端逻辑
│   ├── README.md                                     # 使用文档
│   └── API_TEST.md                                   # API测试文档
└── pom.xml
```

## 四、功能清单

### 已实现功能

✅ **管理员认证**
- 管理员登录
- Token验证
- 自动续期
- 退出登录

✅ **数据统计**
- 总览统计（用户数、测试数、平均分、今日测试）
- 年龄段得分分布
- 量表使用分布
- 测试趋势（最近7天）
- 评估等级分布

✅ **题库管理**
- 题目列表（分页、搜索、筛选）
- 新增题目
- 编辑题目
- 删除题目
- 批量删除

✅ **科普管理**
- 科普列表（分页、搜索）
- 新增科普
- 编辑科普
- 删除科普

✅ **前端界面**
- 响应式设计
- 美观的UI界面
- 流畅的交互体验
- 模态框编辑
- 分页组件

## 五、安全建议

### 5.1 生产环境配置

1. **修改默认密码**
```sql
UPDATE sys_admin SET password = MD5('your_strong_password') WHERE username = 'admin';
```

2. **启用HTTPS**
```nginx
server {
    listen 443 ssl;
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    # ... 其他配置
}
```

3. **配置防火墙**
```bash
# 只允许特定IP访问管理后台
iptables -A INPUT -p tcp --dport 80 -s YOUR_IP -j ACCEPT
iptables -A INPUT -p tcp --dport 80 -j DROP
```

4. **Token加密存储**
- 考虑使用JWT替代简单的UUID
- 增加Token签名验证

5. **日志审计**
- 记录所有管理操作
- 定期审查日志

### 5.2 数据库安全

1. **限制数据库访问**
```sql
-- 创建专用数据库用户
CREATE USER 'ad_admin'@'localhost' IDENTIFIED BY 'strong_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON ad_assessment.* TO 'ad_admin'@'localhost';
FLUSH PRIVILEGES;
```

2. **定期备份**
```bash
# 每天备份数据库
mysqldump -u root -p ad_assessment > backup_$(date +%Y%m%d).sql
```

## 六、监控和维护

### 6.1 日志监控
```bash
# 查看后端日志
tail -f logs/spring.log

# 查看Nginx日志
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### 6.2 性能监控
- 监控数据库连接数
- 监控Redis内存使用
- 监控API响应时间

### 6.3 定期维护
- 清理过期Token（Redis自动过期）
- 清理旧日志文件
- 优化数据库索引
- 更新依赖包

## 七、故障排查

### 7.1 无法登录
- 检查数据库连接
- 检查管理员账号是否存在
- 检查密码是否正确（MD5加密）
- 检查Redis是否运行

### 7.2 Token验证失败
- 检查Redis是否运行
- 检查Token是否过期
- 检查请求头是否正确

### 7.3 接口返回500错误
- 查看后端日志
- 检查数据库连接
- 检查SQL语句是否正确

### 7.4 前端无法访问后端
- 检查CORS配置
- 检查API地址是否正确
- 检查网络连接

## 八、升级说明

### 8.1 数据库升级
如需添加新字段或表，创建升级脚本：
```sql
-- upgrade_v1.1.sql
ALTER TABLE sys_admin ADD COLUMN email VARCHAR(100);
```

### 8.2 代码升级
```bash
# 拉取最新代码
git pull origin main

# 重新编译
mvn clean package

# 重启服务
systemctl restart ad-backend
```

## 九、联系方式

技术支持：请联系系统管理员

---

**部署完成后请务必：**
1. ✅ 修改默认管理员密码
2. ✅ 配置HTTPS（生产环境）
3. ✅ 设置定期数据库备份
4. ✅ 配置日志监控
5. ✅ 测试所有功能是否正常

