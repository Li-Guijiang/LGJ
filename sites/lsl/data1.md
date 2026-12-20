```bash
# ① Docker 安装与验证
# （1）安装 Docker 并启动服务
systemctl stop firewalld            # 如防火墙启动
dnf install -y docker || sudo dnf install -y docker-engine
systemctl start docker

# （2）设置 Docker 开机自启
systemctl enable docker

# （3）验证 Docker 是否安装成功
docker version

# ② 本地镜像导入与管理
# （1）将本地镜像 /backup/nginx-1.23.tar 导入 Docker
mkdir /backup
wget -O /backup/nginx-1.23.tar https://oss.91ready.com/2026-07-28/43eed84e5c3a0c03d41df43cca5d9122/nginx-1.23.tar
docker load -i /backup/nginx-1.23.tar

# （2）查看镜像列表确认 nginx:1.23 镜像存在
docker images | grep nginx

# ③ 容器部署与端口映射
# （1）使用导入的镜像启动容器 mynginx
docker run -d --name mynginx nginx:1.23

# （2）将容器 80 端口映射到宿主机 8080 端口
docker stop mynginx && docker rm mynginx
docker run -d --name mynginx -p 8080:80 nginx:1.23

# （3）验证容器是否正常运行
docker ps | grep mynginx
curl http://localhost:8080

# ④ 数据卷挂载与持久化
# （1）在宿主机创建目录 /opt/nginxdata
mkdir -p /opt/nginxdata

# （2）将宿主机目录挂载到容器 /usr/share/nginx/html
docker stop mynginx && docker rm mynginx
docker run -d --name mynginx -p 8080:80 -v /opt/nginxdata:/usr/share/nginx/html nginx:1.23

# （3）在挂载目录创建测试文件，验证容器内可访问
echo "<h1>Hello from host volume</h1>" > /opt/nginxdata/index.html
curl http://localhost:8080

# ⑤ 网络配置与日志管理
# （1）创建自定义 Docker 网络 mynet
docker network create mynet

# （2）将容器连接到自定义网络
docker network connect mynet mynginx
```

---

### 

```bash
# 任务1：软件准备
# （1）下载源码包
mkdir -p /backup
wget -O /backup/greenplum7.0.0-src-full.tar.gz \
  https://oss.91ready.com/2026-07-28/66d500ff9e9bc0bfcae5eaac1300bb6d/greenplum7.0.0-src-full.tar.gz
ls -lh /backup/greenplum7.0.0-src-full.tar.gz

# （2）解压源码
mkdir -p /opt/greenplum7
tar -xf /backup/greenplum7.0.0-src-full.tar.gz \
  -C /opt/greenplum7 \
  --strip-components=1
ls /opt/greenplum7/configure          # 应存在：/opt/greenplum7/configure

# 任务2：环境配置
# （1）安装 gcc 与 make
yum install -y gcc make

# （2）安装编译依赖
cd /opt/greenplum7
cat README.Rhel-Rocky.bash
yum install -y \
  readline-devel \
  zlib-devel \
  perl \
  perl-ExtUtils-Embed \
  python3-devel \
  libxml2-devel \
  krb5-devel \
  libuuid-devel \
  openssl-devel \
  xerces-c-devel \
  apr-devel \
  libyaml-devel \
  bison \
  flex \
  cmake \
  libzstd-devel \
  uuid-devel

# 任务3：软件编译
# （1）configure 配置
cd /opt/greenplum7
./configure \
  --prefix=/usr/local/gpdb \
  --with-perl \
  --with-python \
  --with-libxml \
  --with-gssapi \
  --with-uuid=ossp

# （2）查询 CPU 核数并保存
nproc
mkdir -p /tmp/002_greenplum7
nproc > /tmp/002_greenplum7/cpu_num.txt
cat /tmp/002_greenplum7/cpu_num.txt

# 任务4：解决编译报错
# （1）修复 costsize.c
vim /opt/greenplum7/src/backend/optimizer/path/costsize.c
# 找到：  double rand_heap_pages;
# 修改为：double rand_heap_pages = 0.0;
# 保存退出

# （2）再次编译（按 CPU 核数并行）
make -j$(nproc)          # 或 make -j4；编译成功后应无 ERROR

# 任务5：软件安装并验证
# （1）安装软件
make install             # 安装路径：/usr/local/gpdb

# （2）查看版本
mkdir -p /tmp/002_greenplum7
/usr/local/gpdb/bin/postgres --version \
  > /tmp/002_greenplum7/greenplum_version.txt
cat /tmp/002_greenplum7/greenplum_version.txt
# 输出类似：postgres (Greenplum Database) 7.0.0
```

---

### 

```bash
# 1. 解压安装包
mkdir /backup
wget -O /backup/redis-6.2.21.tar.gz https://oss.91ready.com/2026-07-28/7dfbe12455eed1e35b6fe97a7976d6c7/redis-6.2.21.tar.gz
mkdir -p /opt/middleware
tar -xzf /backup/redis-6.2.21.tar.gz -C /opt/middleware/

# 2. 进入源码目录并编译
cd /opt/middleware/redis-6.2.21
make
ls -al ./src/ | grep "redis-*"

# 3. 创建配置目录并复制配置文件
mkdir -p /etc/redis
cp redis.conf /etc/redis/

# 4. 修改配置
sed -i 's/^port 6379/port 6380/g' /etc/redis/redis.conf                        # 端口 6380
sed -i 's/^# requirepass foobared/requirepass redis@123/g' /etc/redis/redis.conf  # 密码 redis@123
sed -i 's/^daemonize no/daemonize yes/g' /etc/redis/redis.conf                  # 后台运行
sed -i 's#^logfile .*#logfile /var/log/redis/redis-server.log#' /etc/redis/redis.conf  # 日志文件

# 5. 创建日志目录
mkdir -p /var/log/redis

# 6. 启动 Redis 服务
cd src
./redis-server /etc/redis/redis.conf

# 7. 等待服务启动
sleep 2

# 8. 验证服务
ps -ef | grep redis-server | tee -a /root/redis_install.log
ss -tlnp | grep 6380 | tee -a /root/redis_install.log

# 9. 功能测试
./redis-cli -p 6380 -a redis@123 ping
./redis-cli -p 6380 -a redis@123 set testkey hello
./redis-cli -p 6380 -a redis@123 get testkey

# 10. 日志与运行检查
tail -n 50 /var/log/redis/redis-server.log
ls -ld /var/log/redis
```

写入关键步骤日志文件：

```bash
cat > /root/redis_install.log <<'EOF'
=== Redis 部署与测试关键步骤 ===
1. 解压源码：tar -zxf /backup/redis-6.2.21.tar.gz -C /opt/middleware/
2. 编译：cd /opt/middleware/redis-6.2.21 && make
3. 配置文件：/etc/redis/redis.conf
   port 6380
   requirepass redis@123
   daemonize yes
   logfile /var/log/redis/redis-server.log
4. 启动：redis-server /etc/redis/redis.conf
5. 端口检查：ss -tlnp | grep 6380
6. 功能验证：redis-cli -p 6380 -a redis@123 set testkey hello
   get testkey -> hello
EOF
```

---

### 

```bash
# ① 环境准备
# （1）创建测试目录 /opt/ftest
mkdir -p /opt/ftest
# （2）查看测试目录的磁盘挂载点和可用空间
df -hT /opt/ftest | tee /tmp/ftest_disk_info.txt

# ② 顺序读写测试
# （1）顺序写测试（1GB 文件）
dd if=/dev/zero of=/opt/ftest/testfile bs=1M count=1024 status=progress 2>&1 | tee /tmp/dd_write_result.txt
# （2）顺序读测试
dd if=/opt/ftest/testfile of=/dev/null bs=1M status=progress 2>&1 | tee /tmp/dd_read_result.txt

# ③ 随机读写测试（考虑随机读写需耗费较长时间，测试文件用 10M 即可）
# （1）安装 fio 工具
yum install -y fio
# （2）随机写测试
fio --name=randwrite --filename=/opt/ftest/fio_test --size=10M --rw=randwrite --bs=4k --direct=1 --iodepth=32 --output=/tmp/fio_randwrite.txt
# （3）随机读测试
fio --name=randread --filename=/opt/ftest/fio_test --size=10M --rw=randread --bs=4k --direct=1 --iodepth=32 --output=/tmp/fio_randread.txt

# ④ IOPS 测试（4K 随机读写混合 50%/50%）
fio --name=mix_rw --filename=/opt/ftest/fio_test --size=10M --rw=randrw --rwmixread=50 --bs=4k --direct=1 --iodepth=32 --output=/tmp/fio_mix.txt

# ⑤ 保存测试结果（汇总并显示）
cat /tmp/ftest_disk_info.txt /tmp/dd_write_result.txt /tmp/dd_read_result.txt \
    /tmp/fio_randwrite.txt /tmp/fio_randread.txt /tmp/fio_mix.txt \
    | tee /root/disk_test_summary.txt
```

---

### 

```bash
# 任务1：创建测试文件和目录
# （1）创建测试文件
mkdir -p /opt/backup_test
echo "this is file1" > /opt/backup_test/file1.txt
echo "this is file2" > /opt/backup_test/file2.txt
echo "this is file3" > /opt/backup_test/file3.txt
# （2）创建备份目录
mkdir -p /opt/backup

# 任务2：全量备份
# （1）创建全量备份
mkdir -p /tmp/004_backup
tar -czvf /opt/backup/full_backup.tar.gz /opt/backup_test
echo "tar -czvf /opt/backup/full_backup.tar.gz /opt/backup_test" > /tmp/004_backup/full_backup_cmd.txt
# （2）验证备份文件
tar -tzf /opt/backup/full_backup.tar.gz > /tmp/004_backup/full_backup_check.txt

# 任务3：增量备份
# （1）创建增量备份
echo "new content" >> /opt/backup_test/file1.txt
touch /opt/backup/increment.snar
tar --listed-incremental=/opt/backup/increment.snar \
    -czvf /opt/backup/increment_backup.tar.gz \
    /opt/backup_test
# （2）验证增量备份
tar -tzf /opt/backup/increment_backup.tar.gz > /tmp/004_backup/increment_check.txt

# 任务4：本地“远程”备份
# （1）复制备份文件
mkdir -p /opt/remote_backup
rsync -av /opt/backup/full_backup.tar.gz /opt/remote_backup/
# 或：scp /opt/backup/full_backup.tar.gz 127.0.0.1:/opt/remote_backup/
# （2）验证远程备份
ls -lh /opt/backup/full_backup.tar.gz /opt/remote_backup/full_backup.tar.gz \
    > /tmp/004_backup/remote_backup_check.txt

# 任务5：恢复与验证
# （1）恢复文件
mkdir -p /opt/restore_test
tar -xzvf /opt/backup/full_backup.tar.gz -C /opt/restore_test
# （2）diff 验证
diff -r /opt/backup_test /opt/restore_test/opt/backup_test > /tmp/004_backup/restore_diff.txt
# 若无输出可追加：echo "identical" >> /tmp/004_backup/restore_diff.txt

# 任务6：定时自动备份
# （1）创建备份脚本并赋权
cat > /opt/backup/backup.sh <<'EOF'
#!/bin/bash
tar -czf /opt/backup/auto_backup.tar.gz /opt/backup_test
EOF
chmod +x /opt/backup/backup.sh
# （2）配置 cron 任务（root 用户）
crontab -e
# 添加：0 2 * * * /opt/backup/backup.sh
crontab -l > /tmp/004_backup/cron_backup.txt
```
