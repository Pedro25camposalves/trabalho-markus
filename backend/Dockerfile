# ---- Build stage ----
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app
# Certificados extras (inspeção HTTPS de antivírus). A pasta pode ter só .gitkeep.
COPY certs/ /tmp/extra-ca/
RUN set -eu; \
    for f in /tmp/extra-ca/*.pem /tmp/extra-ca/*.crt; do \
      if [ -f "$f" ]; then \
        alias=$(basename "$f" | sed 's/\.[^.]*$//'); \
        keytool -importcert -noprompt -alias "$alias" \
          -keystore "$JAVA_HOME/lib/security/cacerts" -storepass changeit -file "$f"; \
      fi; \
    done
COPY pom.xml .
RUN mvn dependency:go-offline -q
COPY src ./src
RUN mvn package -DskipTests -q

# ---- Runtime stage ----
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
