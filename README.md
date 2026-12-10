Бұл жоба **№7 және №8 зертханалық жұмыстарды** біріктіреді. Node.js және Express арқылы студенттер туралы мәліметтерді басқаруға, деректер қорына сақтауға және қате сұраныстарды өңдеуге арналған REST API жасалған.

## Қолданылған технологиялар

- **Node.js, Express** — сервер және API.
- **MongoDB, Mongoose** — құжаттық деректер қоры.
- **MySQL, mysql2** — SQL арқылы деректермен жұмыс.
- **Sequelize** — MySQL кестелері мен олардың байланыстарын басқару.
- **Postman** — API сұраныстарын тексеру.

## Жобаның мүмкіндіктері

- Студенттерді қосу, қарау, өзгерту және жою (CRUD).
- Sequelize арқылы студент профилі (1:1), курс сабақтары (1:N) және студенттің курстарға жазылуы (M:N).
- Аты-жөні, email және жас өрістерін тексеру.
- HTTP қателерін өңдеу: **400, 401, 403, 404, 409, 422, 429, 500, 503**.

## Іске қосу

**Қажетті бағдарламалар:** Node.js, MongoDB Server, MySQL Server. MongoDB және MySQL қызметтері қосылып тұруы керек.

Жобаны VS Code-та ашып, әр қосымша үшін **жеке терминал** пайдаланыңыз.

**1. MongoDB**

```powershell
cd mongodb-app
Copy-Item .env.example .env
npm install
npm start
```

Мекенжайы: `http://localhost:3001`

**2. MySQL**

Алдымен MySQL Workbench ішінде `mysql-app/init.sql` файлын орындаңыз.

```powershell
cd mysql-app
Copy-Item .env.example .env
npm install
npm start
```

Мекенжайы: `http://localhost:3002`

**3. Sequelize**

Алдымен MySQL Workbench ішінде `sequelize-app/init.sql` файлын орындаңыз.

```powershell
cd sequelize-app
Copy-Item .env.example .env
npm install
npm start
```

Мекенжайы: `http://localhost:3003`

**Маңызды:** MySQL және Sequelize қосымшаларындағы `.env` файлында `DB_PASSWORD` мәнін өз MySQL құпиясөзіңізге ауыстырыңыз. `.env` файлдарын GitHub-қа жүктемеңіз.

## API-ді тексеру

Postman бағдарламасына `postman/University_Lab7_Lab8.postman_collection.json` файлын **Import** арқылы енгізіңіз.

Сұраныстар үшін тақырыпша (Header):

```text
x-api-key: lab-secret-123
```

Негізгі маршруттар (әр серверде бірдей):

| Әдіс | Маршрут | Қызметі |
|---|---|---|
| POST | `/api/students` | Студент қосу |
| GET | `/api/students` | Студенттер тізімі |
| GET | `/api/students/:id` | Бір студентті қарау |
| PUT | `/api/students/:id` | Студентті өзгерту |
| DELETE | `/api/students/:id` | Студентті жою |

POST сұраныстары postman_collection постманда ашылу керек

## Жоба құрылымы

```text
mongodb-app/       MongoDB және Mongoose API
mysql-app/         MySQL API
sequelize-app/     Sequelize және байланысқан модельдер
shared/            Валидация және қате өңдеу
postman/           Дайын Postman сұраныстары
```