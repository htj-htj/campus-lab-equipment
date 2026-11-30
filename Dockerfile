# JavaEE8 + Tomcat9 部署镜像
# 构建：docker build -t campus-lab-equipment .
# 运行：docker run -p 8082:8080 -e DB_URL=... -e DB_USER=... -e DB_PASSWORD=... campus-lab-equipment
FROM tomcat:9.0-jdk11-temurin

ENV CATALINA_OPTS="-Dfile.encoding=UTF-8"

# 清空默认应用，将 WAR 作为 ROOT 发布，访问路径为 /
RUN rm -rf /usr/local/tomcat/webapps/*
COPY target/campus-lab-equipment.war /usr/local/tomcat/webapps/ROOT.war

EXPOSE 8080
