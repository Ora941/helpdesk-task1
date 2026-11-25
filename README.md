# מערכת לניהול פניות תמיכה – מטלה 1: הקמת הפרויקט

**מגישה:** אורה מזל גורן

השלב הראשון בתוכנית המימוש (`implementation-plan.md`, Phase 1): לקוח, שרת ומסד נתונים פועלים, Prisma מחובר למסד, וכלי ההתראות Notifier מותקן.

קובצי הבסיס: [`project-scope.md`](project-scope.md), [`tech-stack.md`](tech-stack.md), [`implementation-plan.md`](implementation-plan.md).

## דרישות התקנה וגרסאות

| רכיב | גרסה |
| --- | --- |
| Node.js | 22.22 ומעלה (נבדק עם 24.19.0) |
| npm | 11.17.0 |
| Docker Desktop | 4.100.1 (Docker Engine 29.9.3), עם WSL 2 |
| PostgreSQL (תמונת Docker) | `postgres:18` |
| Prisma | 7.10 |
| React | 19 |
| Express | 5 |
| TypeScript | 7.0 |
| Vite | 8 |
| Tailwind CSS | 4 |

את הגרסאות המדויקות אפשר לראות עם `node -v`, `npm -v`, `docker --version`. הגרסאות של כל התלויות נעולות ב־`package-lock.json`.

## מסד הנתונים (Docker)

| פרט | ערך |
| --- | --- |
| תמונה | `postgres:18` |
| מסד | `helpdesk` |
| משתמש / סיסמה | `postgres` / `postgres` (לפיתוח מקומי בלבד) |
| פורט | `5432` (נגיש רק מהמחשב המקומי) |
| נפח אחסון | `db-data` (הנתונים נשמרים גם אחרי עצירה של המכל) |
| מחרוזת חיבור | `postgresql://postgres:postgres@localhost:5432/helpdesk` |

ההגדרות נמצאות ב־[`compose.yaml`](compose.yaml), ושמות המשתנים נמצאים ב־[`server/.env.example`](server/.env.example).

## הרצה מעותק נקי



```bash
git clone https://github.com/Ora941/helpdesk-task1.git
cd helpdesk-task1
npm install
cp server/.env.example server/.env      # ב־PowerShell: copy server\.env.example server\.env
npm run db                               # מפעיל את PostgreSQL ומחכה שיהיה מוכן
npm run db:migrate                       # יוצר את הטבלאות במסד
npm run db:check                         # כותב רשומת דוגמה וקורא אותה בחזרה
npm run dev                              # מפעיל את השרת ואת הלקוח
```



| רכיב | כתובת |
| --- | --- |
| לקוח | http://localhost:5173 |
| שרת | http://localhost:3000 |
| בדיקת חיבור | http://localhost:3000/api/health |

פקודות נוספות: `npm run db:stop` לעצירת המסד, `npm run db:logs` להצגת הלוגים, `npm run typecheck` לבדיקת טיפוסים.

## Prisma

- הסכמה: [`server/prisma/schema.prisma`](server/prisma/schema.prisma). כוללת את המודלים User, Session, Ticket, Message ו־KnowledgeArticle.
- המיגרציה: [`server/prisma/migrations/`](server/prisma/migrations/).
- קוד הבדיקה: [`server/src/db-check.ts`](server/src/db-check.ts). הקוד יוצר פנייה (Ticket) סינתטית וקורא אותה בחזרה לפי המזהה שלה. אפשר להריץ אותו בשתי דרכים:
  - בטרמינל: `npm run db:check`
  - במסך הפתיחה של הלקוח: כפתור **Run check** (נשלחת קריאה ל־`POST /api/db-check`).

הרשומות הסינתטיות נשמרות במסד בכוונה, עם הכתובת `db-check@example.com`. המונה "Saved checks" ממשיך לגדול גם אחרי הפעלה מחדש של המכל, וזו ההוכחה שהנתונים נשמרים.

## Notifier (Agent Notifications)

כלי עזר שמציג התראה בשולחן העבודה כש־Claude Code מסיים משימה או מחכה לתשובה. המקור: https://github.com/777genius/agent-notifications

**התקנה:** בתוך Claude Code (בטרמינל של Cursor) ביקשתי ממנו להתקין את Agent Notifications לפי המאגר `https://github.com/777genius/agent-notifications`. בבדיקה ב־`/plugin`, בלשונית Installed, מופיע הפלאגין **Agent Notifications** (`claude-notifications-go`) במצב מופעל.

**הפעלה והגדרה:**

1. הרצתי ב־Claude Code את הפקודה `/claude-notifications-go:init`. הבדיקות המקדימות, המתקין ויצירת קובץ ההגדרות הצליחו. התראות בשולחן העבודה הופעלו, ללא מעבר לחלון בלחיצה. קובץ ההגדרות נמצא ב־`%APPDATA%\agent-notifications\config.json`.
2. השלב האחרון של ה־init הסתיים בשגיאה (`client activation is not verified`). הסיבה: Claude Code עוד לא טען את הפלאגין החדש. הפתרון היה הפעלה מחדש של Claude Code (`/exit` ואז `claude`).
3. וידאתי בהגדרות Windows (System ← Notifications) שההודעות פעילות ושמצב "נא לא להפריע" כבוי.

**האירוע שיצר את ההתראה:** אחרי ההפעלה מחדש ביקשתי מ־Claude Code: `send a test notification`. כש־Claude Code סיים את התור שלו, הופעל אירוע `Stop` (סיום משימה), והוצגה התראת Windows בשם "Claude Code Notifications". בהתראה מופיעים שם הפרויקט (Task1) ותקציר של התשובה האחרונה.

![התראת Notifier](docs/screenshots/notifier.png)

## בדיקות לפני הגשה

| # | בדיקה | תוצאה | הוכחה |
| --- | --- | --- | --- |
| 1 | הלקוח והשרת פועלים, וקריאה מהלקוח לשרת מחזירה תשובה | ✅ עבר | `docs/screenshots/client-home.png` |
| 2 | המסד פועל ב־Docker, נגיש לשרת ושומר נתונים אחרי הפעלה מחדש | ✅ עבר | `docs/screenshots/db-restart.png` |
| 3 | המיגרציה רצה, ו־Prisma שומר וקורא רשומת דוגמה | ✅ עבר | `docs/screenshots/db-restart.png` |
| 4 | Notifier מותקן ומציג התראה בעקבות אירוע מתועד | ✅ עבר | `docs/screenshots/notifier.png` |
| 5 | אפשר להקים את הפרויקט מעותק נקי לפי ההוראות | ✅ עבר | `docs/screenshots/clean-clone-terminal.png`, `docs/screenshots/clean-clone-client.png` |

**פירוט תוצאות:**

- **בדיקה 1:** מסך הפתיחה הציג "Server and database connected". לחיצה על Run check כתבה את פנייה מספר 2 וקראה אותה בחזרה (Match: Yes).

  ![מסך הפתיחה](docs/screenshots/client-home.png)
- **בדיקות 2 ו־3:** אחרי `npm run db:migrate`, הרצת `npm run db:check` כתבה את פנייה מספר 1 וקראה אותה בחזרה. אחר כך עצרתי את המכל (`npm run db:stop`) והפעלתי אותו מחדש (`npm run db`). בהרצה הבאה של `npm run db:check` נכתבה פנייה מספר 3, והמונה הראה 3 רשומות. כלומר שתי הרשומות שנוצרו לפני ההפעלה מחדש נשמרו.

  ![שמירת נתונים אחרי הפעלה מחדש](docs/screenshots/db-restart.png)
- **בדיקה 5:** שכפלתי את המאגר מ־GitHub לתיקייה חדשה (`task1-clean-test`) והרצתי בה את הפקודות מהסעיף "הרצה מעותק נקי", לפי הסדר: `npm install`, העתקת `.env.example` ל־`.env`, `npm run db`, `npm run db:migrate`, `npm run db:check` ו־`npm run dev`. כל הפקודות הצליחו. הבדיקה בטרמינל החזירה Match: yes, ובדפדפן הופיע "Server and database connected", ולחיצה על Run check הצליחה. העותק משתמש באותו מכל ובאותו מסד כמו הפרויקט המקורי, ולכן המיגרציה כבר הייתה מוחלת, והמונה המשיך מהרשומות הקיימות.

  ![הקמה מעותק נקי – טרמינל](docs/screenshots/clean-clone-terminal.png)

  ![הקמה מעותק נקי – לקוח](docs/screenshots/clean-clone-client.png)

## עבודה עם סוכן הקוד – דוגמה לביקורת

**מה הסוכן הציע:** כשהקמתי את מסד הנתונים, Claude Code יצר קובץ `docker-compose.yml`, ובו מסד נתונים בשם `ticket_system`. ההגדרות עבדו: המכל עלה, והמיגרציה רצה בהצלחה.

**מה בדקתי:** השוויתי את התוצר לדרישות המטלה. נמצאו שני פערים: המטלה דורשת קובץ בשם `compose.yaml` ומסד בשם `helpdesk`.

**מה תיקנתי:**

- שיניתי את שם הקובץ ל־`compose.yaml`.
- שיניתי את שם המסד ל־`helpdesk` בכל המקומות שבהם הוא מופיע: ב־`compose.yaml` (כולל בבדיקת התקינות, healthcheck), ב־`server/.env.example` וב־`server/.env`.
- המשתנה `POSTGRES_DB` נקרא רק בהפעלה הראשונה של המכל, כשנפח האחסון עוד ריק. לכן מחקתי את הנפח הישן (`docker compose down -v`), הפעלתי את המכל מחדש והרצתי שוב את המיגרציה. אחר כך וידאתי עם `npm run db:check` שהכתיבה והקריאה עובדות על המסד החדש.

**הנימוק:** ההצעה של הסוכן הייתה תקינה מבחינה טכנית, אבל לא עמדה בדרישות. מכאן למדתי שלא מספיק לבדוק שהתוצר של הסוכן רץ. צריך גם להשוות אותו לדרישות. למדתי עוד שבשינוי שם המסד לא מספיק לעדכן את קובץ ההגדרות, כי נפח האחסון הקיים שומר את המסד הישן.

## תקלות ידועות ורכיבים שטרם הושלמו

- הזדהות, הרשאות, ניהול פניות, יכולות AI ודוא״ל מתוכננים לשלבים הבאים (Phase 2 ואילך).
- סיסמת המסד ב־`compose.yaml` מיועדת לפיתוח מקומי בלבד.
- הפקודה `/claude-notifications-go:init` של ה־Notifier מסתיימת בשגיאה `client activation is not verified` עד שמפעילים מחדש את Claude Code. אחרי ההפעלה מחדש הכלי עובד.
