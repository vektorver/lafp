FROM liquibase/liquibase:4.31.1

ENV JAVA_OPTS="-Xms32m -Xmx192m"

COPY --chown=liquibase:liquibase changelog /liquibase/changelog
COPY --chown=liquibase:liquibase migrate.sh /liquibase/migrate.sh

CMD ["sh", "/liquibase/migrate.sh"]
