import snowflake from 'snowflake-sdk';

interface SnowflakeConfig {
  account: string;
  username: string;
  password: string;
  warehouse: string;
  database: string;
  schema: string;
}

class SnowflakeService {
  private connection: any;
  private config: SnowflakeConfig;

  constructor() {
    this.config = {
      account: process.env.SNOWFLAKE_ACCOUNT!,
      username: process.env.SNOWFLAKE_USERNAME!,
      password: process.env.SNOWFLAKE_PASSWORD!,
      warehouse: process.env.SNOWFLAKE_WAREHOUSE || 'COMPUTE_WH',
      database: process.env.SNOWFLAKE_DATABASE || 'OPENBITE_DB',
      schema: process.env.SNOWFLAKE_SCHEMA || 'PUBLIC'
    };
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.connection = snowflake.createConnection(this.config);
      this.connection.connect((err: any, conn: any) => {
        if (err) {
          console.error('Unable to connect to Snowflake:', err);
          reject(err);
        } else {
          console.log('Successfully connected to Snowflake');
          resolve();
        }
      });
    });
  }

  async executeQuery(sqlText: string, binds: any[] = []): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.connection.execute({
        sqlText,
        binds,
        complete: (err: any, stmt: any, rows: any[]) => {
          if (err) {
            console.error('Failed to execute statement:', err);
            reject(err);
          } else {
            resolve(rows);
          }
        }
      });
    });
  }

  async syncPublicMeals(): Promise<{ synced: number; errors: number }> {
    try {
      if (!this.connection) {
        await this.connect();
      }

      // Create table if not exists
      await this.executeQuery(`
        CREATE TABLE IF NOT EXISTS MEAL_ANALYTICS (
          ID STRING,
          TIMESTAMP TIMESTAMP_NTZ,
          TOTAL_CALORIES NUMBER(8,2),
          TOTAL_PROTEIN NUMBER(8,2),
          TOTAL_CARBS NUMBER(8,2),
          TOTAL_FAT NUMBER(8,2),
          TOTAL_FIBER NUMBER(8,2),
          ITEM_COUNT NUMBER,
          CREATED_AT TIMESTAMP_NTZ DEFAULT CURRENT_TIMESTAMP(),
          PRIMARY KEY (ID)
        )
      `);

      // Get latest data from Supabase (this would be replaced with actual Supabase query)
      // For now, we'll create some sample data
      const sampleMeals = [
        {
          id: 'meal_' + Date.now(),
          timestamp: new Date().toISOString(),
          total_calories: 450,
          total_protein: 25,
          total_carbs: 40,
          total_fat: 18,
          total_fiber: 8,
          item_count: 3
        }
      ];

      let synced = 0;
      let errors = 0;

      for (const meal of sampleMeals) {
        try {
          await this.executeQuery(`
            MERGE INTO MEAL_ANALYTICS AS target
            USING (SELECT ? as ID, ? as TIMESTAMP, ? as TOTAL_CALORIES, ? as TOTAL_PROTEIN,
                         ? as TOTAL_CARBS, ? as TOTAL_FAT, ? as TOTAL_FIBER, ? as ITEM_COUNT) as source
            ON target.ID = source.ID
            WHEN NOT MATCHED THEN
              INSERT (ID, TIMESTAMP, TOTAL_CALORIES, TOTAL_PROTEIN, TOTAL_CARBS, TOTAL_FAT, TOTAL_FIBER, ITEM_COUNT)
              VALUES (source.ID, source.TIMESTAMP, source.TOTAL_CALORIES, source.TOTAL_PROTEIN,
                     source.TOTAL_CARBS, source.TOTAL_FAT, source.TOTAL_FIBER, source.ITEM_COUNT)
          `, [
            meal.id,
            meal.timestamp,
            meal.total_calories,
            meal.total_protein,
            meal.total_carbs,
            meal.total_fat,
            meal.total_fiber,
            meal.item_count
          ]);
          synced++;
        } catch (error) {
          console.error('Error syncing meal:', error);
          errors++;
        }
      }

      return { synced, errors };
    } catch (error) {
      console.error('Error syncing to Snowflake:', error);
      throw error;
    }
  }

  async getInsights(): Promise<any> {
    try {
      if (!this.connection) {
        await this.connect();
      }

      // Get nutrition insights from Snowflake
      const insights = await this.executeQuery(`
        SELECT
          COUNT(*) as total_meals,
          AVG(TOTAL_CALORIES) as avg_calories,
          AVG(TOTAL_PROTEIN) as avg_protein,
          AVG(TOTAL_CARBS) as avg_carbs,
          AVG(TOTAL_FAT) as avg_fat,
          SUM(CASE WHEN TOTAL_CALORIES > 500 THEN 1 ELSE 0 END) as high_calorie_meals,
          SUM(CASE WHEN TOTAL_PROTEIN > 20 THEN 1 ELSE 0 END) as high_protein_meals
        FROM MEAL_ANALYTICS
        WHERE TIMESTAMP >= DATEADD(day, -30, CURRENT_TIMESTAMP())
      `);

      const trends = await this.executeQuery(`
        SELECT
          DATE_TRUNC('day', TIMESTAMP) as meal_date,
          COUNT(*) as meal_count,
          AVG(TOTAL_CALORIES) as avg_calories
        FROM MEAL_ANALYTICS
        WHERE TIMESTAMP >= DATEADD(day, -7, CURRENT_TIMESTAMP())
        GROUP BY DATE_TRUNC('day', TIMESTAMP)
        ORDER BY meal_date
      `);

      return {
        summary: insights[0] || {},
        trends: trends || []
      };
    } catch (error) {
      console.error('Error getting insights from Snowflake:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    return new Promise((resolve) => {
      if (this.connection) {
        this.connection.destroy((err: any) => {
          if (err) {
            console.error('Error disconnecting from Snowflake:', err);
          } else {
            console.log('Disconnected from Snowflake');
          }
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}

export const snowflakeService = new SnowflakeService();

// Export the function that the routes expect
export async function syncContributionToSnowflake(
  items: any[],
  totals: any,
  timestamp: string
): Promise<void> {
  try {
    // Simple implementation for now
    console.log('Syncing contribution to Snowflake:', { items: items.length, timestamp });
    // In production, you'd implement the actual Snowflake sync logic
  } catch (error) {
    console.error('Error syncing to Snowflake:', error);
    throw error;
  }
}