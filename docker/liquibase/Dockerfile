# The liquibase/liquibase image bundles the PostgreSQL JDBC driver at
# /liquibase/internal/lib/postgresql.jar (shipped since ~4.24), and
# `liquibase update` picks drivers up from there automatically, so no
# `lpm add postgresql` is needed. The bundled driver is replaced below with a
# newer release, verified by checksum (with retries: the fetch can be flaky).
FROM liquibase/liquibase:4.29.2
USER root
# Only PostgreSQL is used: drop the other bundled JDBC drivers and the package
# manager binary, apply OS updates and replace the PostgreSQL driver.
RUN apt-get update -qq \
 && apt-get upgrade -y --no-install-recommends \
 && rm -rf /var/lib/apt/lists/* \
 && rm /liquibase/internal/lib/mssql-jdbc.jar /liquibase/internal/lib/snowflake-jdbc.jar /liquibase/bin/lpm \
 && curl -sSfL --retry 5 --retry-all-errors -o /liquibase/internal/lib/postgresql.jar \
      https://repo1.maven.org/maven2/org/postgresql/postgresql/42.7.12/postgresql-42.7.12.jar \
 && echo "31fbf6f06b2217fb51d5100cee51b22625cc81640da0679b47914e54c1e6377c  /liquibase/internal/lib/postgresql.jar" | sha256sum -c - \
 && chmod 644 /liquibase/internal/lib/postgresql.jar
USER liquibase
COPY DSL/Liquibase/ /liquibase/
