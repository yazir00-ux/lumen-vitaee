import {RVR1960_VERSES} from './versesRvr1960';

export interface AndroidProjectFile {
  id: string;
  path: string;
  name: string;
  language: 'xml' | 'kotlin' | 'toml' | 'json' | 'yaml' | 'properties';
  category: 'Configuración' | 'Datos y BD' | 'Notificación y Worker' | 'Permisos y UI';
  summary: string;
  content: string;
}

const FULL_VERSES_JSON = JSON.stringify(
  RVR1960_VERSES.map((v) => ({
    id: v.id,
    reference: v.reference,
    text: v.text,
    category: v.category,
    translation: v.translation,
  })),
  null,
  2,
);

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  {
    id: 'manifest',
    path: 'app/src/main/AndroidManifest.xml',
    name: 'AndroidManifest.xml',
    language: 'xml',
    category: 'Configuración',
    summary:
      'Declara permisos de notificaciones (API 33+), exclusión de batería, recepción de reinicio y componentes.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- 1. Requerido en Android 13 (API 33+) para mostrar notificaciones -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <!-- 2. Permite re-programar WorkManager y restaurar la notificación al reiniciar el teléfono -->
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

    <!-- 3. Necesario para solicitar exclusión de optimización de batería (Doze / App Standby) -->
    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />

    <!-- 4. Utilizado internamente por WorkManager para completar trabajos en segundo plano -->
    <uses-permission android:name="android.permission.WAKE_LOCK" />

    <application
        android:name=".VersiculoApp"
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.VersiculoPorHora">

        <!-- Pantalla principal -->
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:theme="@style/Theme.VersiculoPorHora">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Receiver para restaurar notificación y WorkManager tras reiniciar el dispositivo -->
        <receiver
            android:name=".receiver.BootCompletedReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.QUICKBOOT_POWERON" />
            </intent-filter>
        </receiver>

        <!-- Receiver de respaldo: en Android 14+ re-ancla la notificación si el usuario intenta deslizarla -->
        <receiver
            android:name=".receiver.NotificationDismissedReceiver"
            android:enabled="true"
            android:exported="false" />

    </application>

</manifest>`,
  },
  {
    id: 'libs-toml',
    path: 'gradle/libs.versions.toml',
    name: 'libs.versions.toml',
    language: 'toml',
    category: 'Configuración',
    summary:
      'Catálogo de versiones con Jetpack Compose, Room SQLite, WorkManager, DataStore y Kotlin Serialization.',
    content: `[versions]
agp = "8.7.2"
kotlin = "2.0.21"
ksp = "2.0.21-1.0.27"
coreKtx = "1.15.0"
lifecycleRuntimeKtx = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.11.00"
workRuntime = "2.10.0"
room = "2.6.1"
datastore = "1.1.1"
kotlinxSerialization = "1.7.3"
coroutines = "1.9.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }

# Jetpack Compose + Material 3
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }

# Ejecución en segundo plano cada hora
androidx-work-runtime-ktx = { group = "androidx.work", name = "work-runtime-ktx", version.ref = "workRuntime" }

# Base de datos SQLite local (Room)
androidx-room-runtime = { group = "androidx.room", name = "room-runtime", version.ref = "room" }
androidx-room-ktx = { group = "androidx.room", name = "room-ktx", version.ref = "room" }
androidx-room-compiler = { group = "androidx.room", name = "room-compiler", version.ref = "room" }

# Almacenamiento de preferencias e historial ligero
androidx-datastore-preferences = { group = "androidx.datastore", name = "datastore-preferences", version.ref = "datastore" }

# Serialización JSON para carga inicial de versículos
kotlinx-serialization-json = { group = "org.jetbrains.kotlinx", name = "kotlinx-serialization-json", version.ref = "kotlinxSerialization" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
kotlin-serialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
ksp = { id = "com.google.devtools.ksp", version.ref = "ksp" }`,
  },
  {
    id: 'build-gradle',
    path: 'app/build.gradle.kts',
    name: 'build.gradle.kts',
    language: 'kotlin',
    category: 'Configuración',
    summary:
      'Configuración Gradle del módulo :app con SDK 35, Compose, Room KSP, WorkManager y DataStore.',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.serialization)
    alias(libs.plugins.ksp)
}

android {
    namespace = "com.versiculoporhora.app"
    compileSdk = 35
    buildToolsVersion = "35.0.0"

    defaultConfig {
        applicationId = "com.versiculoporhora.app"
        minSdk = 26 // Android 8.0+ (canales de notificación nativos)
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)

    // UI Compose
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)

    // Tareas periódicas cada 1 hora
    implementation(libs.androidx.work.runtime.ktx)

    // Room SQLite + KSP
    implementation(libs.androidx.room.runtime)
    implementation(libs.androidx.room.ktx)
    ksp(libs.androidx.room.compiler)

    // DataStore + JSON
    implementation(libs.androidx.datastore.preferences)
    implementation(libs.kotlinx.serialization.json)
    implementation(libs.kotlinx.coroutines.android)
}`,
  },
  {
    id: 'verse-entity',
    path: 'app/src/main/java/com/versiculoporhora/app/data/model/VerseEntity.kt',
    name: 'VerseEntity.kt',
    language: 'kotlin',
    category: 'Datos y BD',
    summary:
      'Entidades Room para versículos bíblicos RVR1960 y tabla de registro histórico anti-repetición.',
    content: `package com.versiculoporhora.app.data.model

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.PrimaryKey
import kotlinx.serialization.Serializable

/**
 * Representa un versículo bíblico Reina-Valera 1960 almacenado en SQLite (Room).
 * También es @Serializable para poder importarse directamente desde assets/verses_rvr1960.json.
 */
@Serializable
@Entity(tableName = "verses")
data class VerseEntity(
    @PrimaryKey
    val id: Int,
    val reference: String,
    val text: String,
    val category: String, // "Ánimo", "Fe", "Paz", "Sabiduría", "Amor"
    val translation: String = "RVR1960"
)

/**
 * Registro persistente de IDs ya mostrados.
 * Ningún versículo puede volver a salir mientras su ID exista en esta tabla.
 * Cuando COUNT(shown_verses) == COUNT(verses), la tabla se vacía automáticamente.
 */
@Entity(tableName = "shown_verses")
data class ShownVerseEntity(
    @PrimaryKey
    @ColumnInfo(name = "verse_id")
    val verseId: Int,
    @ColumnInfo(name = "shown_at_epoch_ms")
    val shownAtEpochMs: Long = System.currentTimeMillis()
)

data class ReadingProgress(
    val readCount: Int,
    val totalCount: Int,
    val cycleNumber: Int
)`,
  },
  {
    id: 'verse-dao-db',
    path: 'app/src/main/java/com/versiculoporhora/app/data/local/VerseDatabase.kt',
    name: 'VerseDatabase.kt',
    language: 'kotlin',
    category: 'Datos y BD',
    summary:
      'DAO y Base de datos Room SQLite que precarga automáticamente el archivo JSON local en el primer arranque.',
    content: `package com.versiculoporhora.app.data.local

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import com.versiculoporhora.app.data.model.ShownVerseEntity
import com.versiculoporhora.app.data.model.VerseEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.launch
import kotlinx.serialization.json.Json

@Dao
interface VerseDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAllVerses(verses: List<VerseEntity>)

    @Query("SELECT COUNT(*) FROM verses")
    suspend fun getTotalVerseCount(): Int

    @Query("SELECT COUNT(*) FROM verses")
    fun observeTotalVerseCount(): Flow<Int>

    @Query("SELECT * FROM verses WHERE id = :id LIMIT 1")
    suspend fun getVerseById(id: Int): VerseEntity?

    /**
     * Obtiene un versículo aleatorio que NO esté registrado en shown_verses.
     * SQLite RANDOM() garantiza selección uniforme entre los pendientes.
     */
    @Query("""
        SELECT * FROM verses
        WHERE id NOT IN (SELECT verse_id FROM shown_verses)
        ORDER BY RANDOM()
        LIMIT 1
    """)
    suspend fun getRandomUnseenVerse(): VerseEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun markVerseAsShown(shown: ShownVerseEntity)

    @Query("SELECT COUNT(*) FROM shown_verses")
    fun observeShownCount(): Flow<Int>

    @Query("SELECT COUNT(*) FROM shown_verses")
    suspend fun getShownCount(): Int

    /** Limpia el historial cuando se completa el 100% de la lista disponible. */
    @Query("DELETE FROM shown_verses")
    suspend fun clearShownHistory()
}

@Database(
    entities = [VerseEntity::class, ShownVerseEntity::class],
    version = 1,
    exportSchema = false
)
abstract class VerseDatabase : RoomDatabase() {
    abstract fun verseDao(): VerseDao

    companion object {
        @Volatile
        private var INSTANCE: VerseDatabase? = null

        fun getInstance(context: Context): VerseDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    VerseDatabase::class.java,
                    "versiculo_por_hora.db"
                )
                    .addCallback(SeedDatabaseCallback(context.applicationContext))
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }

    private class SeedDatabaseCallback(
        private val context: Context
    ) : Callback() {
        override fun onCreate(db: SupportSQLiteDatabase) {
            super.onCreate(db)
            CoroutineScope(Dispatchers.IO).launch {
                val jsonText = context.assets
                    .open("verses_rvr1960.json")
                    .bufferedReader()
                    .use { it.readText() }
                val verses = Json { ignoreUnknownKeys = true }
                    .decodeFromString<List<VerseEntity>>(jsonText)
                getInstance(context).verseDao().insertAllVerses(verses)
            }
        }
    }
}`,
  },
  {
    id: 'preferences-manager',
    path: 'app/src/main/java/com/versiculoporhora/app/data/local/PreferencesManager.kt',
    name: 'PreferencesManager.kt',
    language: 'kotlin',
    category: 'Datos y BD',
    summary:
      'DataStore Preferences para guardar el estado del botón Activar/Desactivar, versículo actual y número de ciclo.',
    content: `package com.versiculoporhora.app.data.local

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore(name = "versiculo_prefs")

class PreferencesManager(private val context: Context) {

    private object Keys {
        val NOTIFICATION_ENABLED = booleanPreferencesKey("notification_enabled")
        val CURRENT_VERSE_ID = intPreferencesKey("current_verse_id")
        val CYCLE_NUMBER = intPreferencesKey("cycle_number")
        val LAST_UPDATED_MS = longPreferencesKey("last_updated_ms")
        val DARK_MODE = booleanPreferencesKey("dark_mode")
    }

    val isNotificationEnabled: Flow<Boolean> = context.dataStore.data
        .map { prefs -> prefs[Keys.NOTIFICATION_ENABLED] ?: true }

    val currentVerseId: Flow<Int?> = context.dataStore.data
        .map { prefs -> prefs[Keys.CURRENT_VERSE_ID] }

    val cycleNumber: Flow<Int> = context.dataStore.data
        .map { prefs -> prefs[Keys.CYCLE_NUMBER] ?: 1 }

    val isDarkMode: Flow<Boolean?> = context.dataStore.data
        .map { prefs -> prefs[Keys.DARK_MODE] }

    suspend fun getNotificationEnabledSnapshot(): Boolean = isNotificationEnabled.first()

    suspend fun getCurrentVerseIdSnapshot(): Int? = currentVerseId.first()

    suspend fun setNotificationEnabled(enabled: Boolean) {
        context.dataStore.edit { prefs ->
            prefs[Keys.NOTIFICATION_ENABLED] = enabled
        }
    }

    suspend fun saveCurrentVerse(verseId: Int, incrementedCycle: Boolean = false) {
        context.dataStore.edit { prefs ->
            prefs[Keys.CURRENT_VERSE_ID] = verseId
            prefs[Keys.LAST_UPDATED_MS] = System.currentTimeMillis()
            if (incrementedCycle) {
                val prev = prefs[Keys.CYCLE_NUMBER] ?: 1
                prefs[Keys.CYCLE_NUMBER] = prev + 1
            }
        }
    }

    suspend fun setDarkMode(dark: Boolean) {
        context.dataStore.edit { prefs ->
            prefs[Keys.DARK_MODE] = dark
        }
    }
}`,
  },
  {
    id: 'verse-repository',
    path: 'app/src/main/java/com/versiculoporhora/app/data/repository/VerseRepository.kt',
    name: 'VerseRepository.kt',
    language: 'kotlin',
    category: 'Datos y BD',
    summary:
      'Orquesta la lógica anti-repetición con Mutex y reinicio automático al alcanzar el 100% de versículos leídos.',
    content: `package com.versiculoporhora.app.data.repository

import android.content.Context
import com.versiculoporhora.app.data.local.PreferencesManager
import com.versiculoporhora.app.data.local.VerseDatabase
import com.versiculoporhora.app.data.model.ReadingProgress
import com.versiculoporhora.app.data.model.ShownVerseEntity
import com.versiculoporhora.app.data.model.VerseEntity
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json

class VerseRepository(private val context: Context) {

    private val database = VerseDatabase.getInstance(context)
    private val dao = database.verseDao()
    val prefs = PreferencesManager(context)

    companion object {
        // Evita condiciones de carrera si Worker y UI consultan simultáneamente
        private val selectionMutex = Mutex()
    }

    /** Garantiza que la tabla verses esté poblada incluso antes del primer acceso al DAO. */
    private suspend fun ensureSeeded() {
        if (dao.getTotalVerseCount() == 0) {
            val jsonText = context.assets
                .open("verses_rvr1960.json")
                .bufferedReader()
                .use { it.readText() }
            val verses = Json { ignoreUnknownKeys = true }
                .decodeFromString<List<VerseEntity>>(jsonText)
            dao.insertAllVerses(verses)
        }
    }

    /**
     * Algoritmo anti-repetición:
     * 1. Busca un versículo aleatorio cuyo ID no exista en 'shown_verses'.
     * 2. Si no quedan pendientes (100% mostrados), vacía 'shown_verses' e incrementa el ciclo.
     * 3. Registra el nuevo ID en 'shown_verses' y actualiza 'current_verse_id'.
     */
    suspend fun rotateToNextHourlyVerse(): VerseEntity = withContext(Dispatchers.IO) {
        selectionMutex.withLock {
            ensureSeeded()

            var nextVerse = dao.getRandomUnseenVerse()
            var didResetCycle = false

            if (nextVerse == null) {
                // El usuario completó el 100% de los versículos disponibles -> reinicio automático
                dao.clearShownHistory()
                didResetCycle = true
                nextVerse = dao.getRandomUnseenVerse()
                    ?: error("La base de datos de versículos está vacía.")
            }

            dao.markVerseAsShown(ShownVerseEntity(verseId = nextVerse.id))
            prefs.saveCurrentVerse(verseId = nextVerse.id, incrementedCycle = didResetCycle)
            nextVerse
        }
    }

    /** Obtiene el versículo actual de la hora o selecciona uno si es la primera apertura. */
    suspend fun getOrCreateCurrentVerse(): VerseEntity = withContext(Dispatchers.IO) {
        ensureSeeded()
        val currentId = prefs.getCurrentVerseIdSnapshot()
        if (currentId != null) {
            dao.getVerseById(currentId)?.let { return@withContext it }
        }
        rotateToNextHourlyVerse()
    }

    fun observeReadingProgress(): Flow<ReadingProgress> {
        return combine(
            dao.observeShownCount(),
            dao.observeTotalVerseCount(),
            prefs.cycleNumber
        ) { read, total, cycle ->
            ReadingProgress(
                readCount = read,
                totalCount = total,
                cycleNumber = cycle
            )
        }
    }
}`,
  },
  {
    id: 'notification-manager',
    path: 'app/src/main/java/com/versiculoporhora/app/notification/VerseNotificationManager.kt',
    name: 'VerseNotificationManager.kt',
    language: 'kotlin',
    category: 'Notificación y Worker',
    summary:
      'Construye la notificación persistente (ongoing, VISIBILITY_PUBLIC, ID fijo 1001) en pantalla de bloqueo y barra.',
    content: `package com.versiculoporhora.app.notification

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.versiculoporhora.app.MainActivity
import com.versiculoporhora.app.R
import com.versiculoporhora.app.data.model.VerseEntity
import com.versiculoporhora.app.receiver.NotificationDismissedReceiver

class VerseNotificationManager(private val context: Context) {

    companion object {
        const val CHANNEL_ID = "hourly_verse_persistent_channel"
        // ID fijo: garantiza que cada hora se REEMPLACE la notificación anterior sin acumular
        const val NOTIFICATION_ID = 1001
    }

    private val systemManager =
        context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

    init {
        createNotificationChannel()
    }

    private fun createNotificationChannel() {
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Lumen Vitae (Pantalla de bloqueo)",
            NotificationManager.IMPORTANCE_DEFAULT
        ).apply {
            description = "Muestra de forma continua el versículo bíblico RVR1960 de la hora actual."
            // Visible completo en pantalla de bloqueo sin ocultar el texto
            lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            setSound(null, null) // Actualización silenciosa cada hora
            enableVibration(false)
            setShowBadge(false)
        }
        systemManager.createNotificationChannel(channel)
    }

    fun showOrUpdatePersistentVerse(verse: VerseEntity) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) return
        }

        val openAppIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val contentPendingIntent = PendingIntent.getActivity(
            context,
            0,
            openAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        // Si en Android 14+ el usuario desliza la notificación, este receiver la vuelve a anclar
        val deleteIntent = Intent(context, NotificationDismissedReceiver::class.java)
        val deletePendingIntent = PendingIntent.getBroadcast(
            context,
            1,
            deleteIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val title = "\${verse.reference} · \${verse.category} (\${verse.translation})"

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_verse_notification)
            .setContentTitle(title)
            .setContentText(verse.text)
            .setStyle(
                NotificationCompat.BigTextStyle()
                    .setBigContentTitle(title)
                    .bigText(verse.text)
                    .setSummaryText("Lumen Vitae")
            )
            // Propiedades clave para persistencia:
            .setOngoing(true)                 // No deslizable en Android <= 13 y marcada como fija
            .setAutoCancel(false)             // No se cierra al tocar
            .setOnlyAlertOnce(true)           // No vuelve a sonar ni vibrar al actualizarse cada hora
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC) // Texto completo en pantalla de bloqueo
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setContentIntent(contentPendingIntent)
            .setDeleteIntent(deletePendingIntent)
            .build()

        // Aplicar FLAG_NO_CLEAR refuerza que no se elimine con "Borrar todo"
        notification.flags = notification.flags or Notification.FLAG_NO_CLEAR or Notification.FLAG_ONGOING_EVENT

        NotificationManagerCompat.from(context).notify(NOTIFICATION_ID, notification)
    }

    fun cancelPersistentNotification() {
        NotificationManagerCompat.from(context).cancel(NOTIFICATION_ID)
    }
}`,
  },
  {
    id: 'hourly-worker',
    path: 'app/src/main/java/com/versiculoporhora/app/worker/HourlyVerseWorker.kt',
    name: 'HourlyVerseWorker.kt',
    language: 'kotlin',
    category: 'Notificación y Worker',
    summary:
      'WorkManager CoroutineWorker que rota el versículo exactamente cada 1 hora incluso con la app cerrada.',
    content: `package com.versiculoporhora.app.worker

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.versiculoporhora.app.data.repository.VerseRepository
import com.versiculoporhora.app.notification.VerseNotificationManager
import java.util.concurrent.TimeUnit

class HourlyVerseWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        return try {
            val repository = VerseRepository(applicationContext)
            val isEnabled = repository.prefs.getNotificationEnabledSnapshot()

            if (!isEnabled) {
                // Si el usuario desactivó la notificación desde la UI, no publicamos nada
                return Result.success()
            }

            // Selecciona un versículo aleatorio no repetido y actualiza el historial
            val nextVerse = repository.rotateToNextHourlyVerse()

            // Reemplaza la notificación ID 1001 con el nuevo versículo
            VerseNotificationManager(applicationContext)
                .showOrUpdatePersistentVerse(nextVerse)

            Result.success()
        } catch (e: Exception) {
            Result.retry()
        }
    }
}

object VerseWorkScheduler {
    private const val UNIQUE_WORK_NAME = "hourly_verse_rotation_work"

    /**
     * Programa la tarea periódica exactamente cada 1 hora.
     * Sobrevive al cierre de la app y se ejecuta en segundo plano.
     */
    fun scheduleHourlyRotation(context: Context) {
        val request = PeriodicWorkRequestBuilder<HourlyVerseWorker>(
            repeatInterval = 1,
            repeatIntervalTimeUnit = TimeUnit.HOURS
        )
            .addTag(UNIQUE_WORK_NAME)
            .build()

        WorkManager.getInstance(context).enqueueUniquePeriodicWork(
            UNIQUE_WORK_NAME,
            ExistingPeriodicWorkPolicy.KEEP,
            request
        )
    }

    fun cancelHourlyRotation(context: Context) {
        WorkManager.getInstance(context).cancelUniqueWork(UNIQUE_WORK_NAME)
    }
}`,
  },
  {
    id: 'receivers',
    path: 'app/src/main/java/com/versiculoporhora/app/receiver/Receivers.kt',
    name: 'Receivers.kt',
    language: 'kotlin',
    category: 'Notificación y Worker',
    summary:
      'BootCompletedReceiver para reinicios del dispositivo y NotificationDismissedReceiver para mantener persistencia en Android 14+.',
    content: `package com.versiculoporhora.app.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.versiculoporhora.app.data.repository.VerseRepository
import com.versiculoporhora.app.notification.VerseNotificationManager
import com.versiculoporhora.app.worker.VerseWorkScheduler
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

/**
 * Se ejecuta cuando el teléfono termina de encenderse (BOOT_COMPLETED).
 * Re-activa WorkManager y vuelve a mostrar la notificación persistente si estaba habilitada.
 */
class BootCompletedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED &&
            intent.action != "android.intent.action.QUICKBOOT_POWERON"
        ) return

        val pendingResult = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val repo = VerseRepository(context)
                if (repo.prefs.getNotificationEnabledSnapshot()) {
                    val current = repo.getOrCreateCurrentVerse()
                    VerseNotificationManager(context).showOrUpdatePersistentVerse(current)
                    VerseWorkScheduler.scheduleHourlyRotation(context)
                }
            } finally {
                pendingResult.finish()
            }
        }
    }
}

/**
 * En Android 14+, el sistema permite al usuario deslizar algunas notificaciones ongoing.
 * Si la función sigue activa, re-publicamos inmediatamente el versículo de la hora actual.
 */
class NotificationDismissedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val pendingResult = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val repo = VerseRepository(context)
                if (repo.prefs.getNotificationEnabledSnapshot()) {
                    val current = repo.getOrCreateCurrentVerse()
                    VerseNotificationManager(context).showOrUpdatePersistentVerse(current)
                }
            } finally {
                pendingResult.finish()
            }
        }
    }
}`,
  },
  {
    id: 'permission-helper',
    path: 'app/src/main/java/com/versiculoporhora/app/permissions/PermissionHelper.kt',
    name: 'PermissionHelper.kt',
    language: 'kotlin',
    category: 'Permisos y UI',
    summary:
      'Verifica y solicita POST_NOTIFICATIONS (Android 13+) y exclusión de optimización de batería (Doze Mode).',
    content: `package com.versiculoporhora.app.permissions

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import androidx.core.content.ContextCompat

object PermissionHelper {

    fun hasNotificationPermission(context: Context): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
    }

    fun isIgnoringBatteryOptimizations(context: Context): Boolean {
        val powerManager = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        return powerManager.isIgnoringBatteryOptimizations(context.packageName)
    }

    /**
     * Abre el diálogo del sistema para excluir la app de la optimización de batería,
     * evitando que fabricantes agresivos detengan el WorkManager cada hora.
     */
    @SuppressLint("BatteryLife")
    fun createBatteryOptimizationIntent(context: Context): Intent {
        return Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
            data = Uri.parse("package:\${context.packageName}")
        }
    }
}`,
  },
  {
    id: 'main-activity-ui',
    path: 'app/src/main/java/com/versiculoporhora/app/MainActivity.kt',
    name: 'MainActivity.kt',
    language: 'kotlin',
    category: 'Permisos y UI',
    summary:
      'App Compose minimalista (Claro/Oscuro): versículo en grande, botón Activar/Desactivar, Copiar/Compartir y progreso X de Y.',
    content: `package com.versiculoporhora.app

import android.Manifest
import android.app.Application
import android.content.Intent
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.compose.viewModel
import com.versiculoporhora.app.data.model.ReadingProgress
import com.versiculoporhora.app.data.model.VerseEntity
import com.versiculoporhora.app.data.repository.VerseRepository
import com.versiculoporhora.app.notification.VerseNotificationManager
import com.versiculoporhora.app.permissions.PermissionHelper
import com.versiculoporhora.app.worker.VerseWorkScheduler
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

class VersiculoApp : Application() {
    override fun onCreate() {
        super.onCreate()
        // Asegura que WorkManager esté programado al iniciar la aplicación
        VerseWorkScheduler.scheduleHourlyRotation(this)
    }
}

class MainViewModel(application: Application) : AndroidViewModel(application) {
    private val repo = VerseRepository(application)
    private val notificationManager = VerseNotificationManager(application)

    private val _currentVerse = MutableStateFlow<VerseEntity?>(null)
    val currentVerse: StateFlow<VerseEntity?> = _currentVerse.asStateFlow()

    val isNotificationEnabled: StateFlow<Boolean> = repo.prefs.isNotificationEnabled
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), true)

    val progress: StateFlow<ReadingProgress> = repo.observeReadingProgress()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), ReadingProgress(0, 0, 1))

    val isDarkMode: StateFlow<Boolean?> = repo.prefs.isDarkMode
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), null)

    init {
        viewModelScope.launch {
            val verse = repo.getOrCreateCurrentVerse()
            _currentVerse.value = verse
            if (repo.prefs.getNotificationEnabledSnapshot()) {
                notificationManager.showOrUpdatePersistentVerse(verse)
                VerseWorkScheduler.scheduleHourlyRotation(getApplication())
            }
        }
    }

    fun toggleLockScreenNotification(enabled: Boolean) {
        viewModelScope.launch {
            repo.prefs.setNotificationEnabled(enabled)
            if (enabled) {
                val verse = _currentVerse.value ?: repo.getOrCreateCurrentVerse()
                _currentVerse.value = verse
                notificationManager.showOrUpdatePersistentVerse(verse)
                VerseWorkScheduler.scheduleHourlyRotation(getApplication())
            } else {
                notificationManager.cancelPersistentNotification()
                VerseWorkScheduler.cancelHourlyRotation(getApplication())
            }
        }
    }

    fun toggleDarkMode(dark: Boolean) {
        viewModelScope.launch {
            repo.prefs.setDarkMode(dark)
        }
    }
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val vm: MainViewModel = viewModel()
            val storedDark by vm.isDarkMode.collectAsState()
            val useDark = storedDark ?: isSystemInDarkTheme()

            val colorScheme = if (useDark) {
                darkColorScheme(
                    background = androidx.compose.ui.graphics.Color(0xFF0D0E10),
                    surface = androidx.compose.ui.graphics.Color(0xFF16181D),
                    primary = androidx.compose.ui.graphics.Color(0xFF9BB7D4),
                    onPrimary = androidx.compose.ui.graphics.Color(0xFF0D0E10),
                    onBackground = androidx.compose.ui.graphics.Color(0xFFF2F2EE)
                )
            } else {
                lightColorScheme(
                    background = androidx.compose.ui.graphics.Color(0xFFF8F8F6),
                    surface = androidx.compose.ui.graphics.Color(0xFFFFFFFF),
                    primary = androidx.compose.ui.graphics.Color(0xFF1E3A5F),
                    onPrimary = androidx.compose.ui.graphics.Color(0xFFFFFFFF),
                    onBackground = androidx.compose.ui.graphics.Color(0xFF141413)
                )
            }

            MaterialTheme(colorScheme = colorScheme) {
                VersiculoHomeScreen(vm = vm, isDark = useDark)
            }
        }
    }
}

@Composable
fun VersiculoHomeScreen(vm: MainViewModel, isDark: Boolean) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    val verse by vm.currentVerse.collectAsState()
    val isEnabled by vm.isNotificationEnabled.collectAsState()
    val progress by vm.progress.collectAsState()

    var hasNotifPerm by remember { mutableStateOf(PermissionHelper.hasNotificationPermission(context)) }
    var batteryIgnored by remember { mutableStateOf(PermissionHelper.isIgnoringBatteryOptimizations(context)) }

    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        hasNotifPerm = granted
        if (granted && isEnabled) {
            vm.toggleLockScreenNotification(true)
        }
    }

    // Solicitud automática al abrir la app por primera vez
    LaunchedEffect(Unit) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && !hasNotifPerm) {
            permissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }

    Scaffold(
        snackbarHost = { SnackbarHost(snackbarHostState) },
        containerColor = MaterialTheme.colorScheme.background
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .padding(horizontal = 24.dp, vertical = 20.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            // Cabecera minimalista
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Lumen Vitae",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
                IconButton(onClick = { vm.toggleDarkMode(!isDark) }) {
                    Icon(
                        painter = painterResource(
                            id = if (isDark) R.drawable.ic_light_mode else R.drawable.ic_dark_mode
                        ),
                        contentDescription = "Cambiar tema"
                    )
                }
            }

            // Aviso discreto si falta permiso de batería o notificaciones
            if (!hasNotifPerm || !batteryIgnored) {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = MaterialTheme.colorScheme.surface,
                    tonalElevation = 1.dp,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            text = "Configura permisos para garantizar la actualización cada hora:",
                            style = MaterialTheme.typography.bodySmall
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            if (!hasNotifPerm && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                                TextButton(onClick = {
                                    permissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                                }) { Text("Permitir notificaciones") }
                            }
                            if (!batteryIgnored) {
                                TextButton(onClick = {
                                    context.startActivity(PermissionHelper.createBatteryOptimizationIntent(context))
                                    batteryIgnored = PermissionHelper.isIgnoringBatteryOptimizations(context)
                                }) { Text("Excluir batería") }
                            }
                        }
                    }
                }
            }

            // Bloque central: Versículo actual en grande
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                verse?.let { v ->
                    Text(
                        text = "\${v.translation} · \${v.category}",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.6f)
                    )
                    Text(
                        text = "“\${v.text}”",
                        fontFamily = FontFamily.Serif,
                        fontSize = 28.sp,
                        lineHeight = 38.sp,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = v.reference,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.primary
                    )

                    // Botones Copiar y Compartir
                    Row(
                        modifier = Modifier.padding(top = 8.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        OutlinedButton(
                            onClick = {
                                val formatted = "\\"\${v.text}\\" — \${v.reference} (RVR1960)"
                                clipboard.setText(AnnotatedString(formatted))
                                scope.launch {
                                    snackbarHostState.showSnackbar("Versículo copiado al portapapeles")
                                }
                            },
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Icon(painterResource(R.drawable.ic_copy), contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(8.dp))
                            Text("Copiar")
                        }

                        OutlinedButton(
                            onClick = {
                                val shareIntent = Intent(Intent.ACTION_SEND).apply {
                                    type = "text/plain"
                                    putExtra(Intent.EXTRA_TEXT, "\\"\${v.text}\\" — \${v.reference} (RVR1960)")
                                }
                                context.startActivity(Intent.createChooser(shareIntent, "Compartir versículo"))
                            },
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Icon(painterResource(R.drawable.ic_share), contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(8.dp))
                            Text("Compartir")
                        }
                    }
                }
            }

            // Pie: Botón Activar/Desactivar notificación fija + Indicador de progreso
            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                Button(
                    onClick = { vm.toggleLockScreenNotification(!isEnabled) },
                    modifier = Modifier.fillMaxWidth().height(52.dp),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Icon(
                        painter = painterResource(
                            id = if (isEnabled) R.drawable.ic_bell_on else R.drawable.ic_bell_off
                        ),
                        contentDescription = null
                    )
                    Spacer(Modifier.width(10.dp))
                    Text(
                        text = if (isEnabled)
                            "Desactivar notificación en pantalla de bloqueo"
                        else
                            "Activar notificación en pantalla de bloqueo"
                    )
                }

                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "Versículos leídos: \${progress.readCount} de \${progress.totalCount}",
                            style = MaterialTheme.typography.bodySmall,
                            fontWeight = FontWeight.Medium
                        )
                        Text(
                            text = "Ciclo \${progress.cycleNumber}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.6f)
                        )
                    }
                    val ratio = if (progress.totalCount > 0)
                        progress.readCount.toFloat() / progress.totalCount.toFloat()
                    else 0f
                    LinearProgressIndicator(
                        progress = { ratio },
                        modifier = Modifier.fillMaxWidth().height(6.dp)
                    )
                }
            }
        }
    }
}`,
  },
  {
    id: 'verses-json',
    path: 'app/src/main/assets/verses_rvr1960.json',
    name: 'verses_rvr1960.json',
    language: 'json',
    category: 'Datos y BD',
    summary:
      'Base local completa con las 60 citas Reina-Valera 1960 categorizadas lista para compilar en el APK.',
    content: FULL_VERSES_JSON,
  },
  {
    id: 'notif-icon',
    path: 'app/src/main/res/drawable/ic_verse_notification.xml',
    name: 'ic_verse_notification.xml',
    language: 'xml',
    category: 'Configuración',
    summary:
      'Ícono vectorial monocromo requerido por Android para mostrar la notificación en barra de estado y pantalla de bloqueo.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M18,2H6C4.9,2 4,2.9 4,4v16c0,1.1 0.9,2 2,2h12c1.1,0 2,-0.9 2,-2V4C20,2.9 19.1,2 18,2zM6,4h5v8l-2.5,-1.5L6,12V4z" />
</vector>`,
  },
  {
    id: 'strings-xml',
    path: 'app/src/main/res/values/strings.xml',
    name: 'strings.xml',
    language: 'xml',
    category: 'Configuración',
    summary:
      'Recursos de texto base para el nombre de la aplicación en el lanzador y configuración del sistema.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Lumen Vitae</string>
</resources>`,
  },
  {
    id: 'themes-xml',
    path: 'app/src/main/res/values/themes.xml',
    name: 'themes.xml',
    language: 'xml',
    category: 'Configuración',
    summary:
      'Tema base XML referido por AndroidManifest.xml antes de renderizar la UI de Jetpack Compose.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.VersiculoPorHora" parent="android:Theme.Material.Light.NoActionBar" />
</resources>`,
  },
  {
    id: 'root-build-gradle',
    path: 'build.gradle.kts',
    name: 'build.gradle.kts (raíz)',
    language: 'kotlin',
    category: 'Configuración',
    summary: 'Archivo Gradle raíz que declara los plugins de Android, Kotlin, Compose y KSP.',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.kotlin.serialization) apply false
    alias(libs.plugins.ksp) apply false
}`,
  },
  {
    id: 'settings-gradle',
    path: 'settings.gradle.kts',
    name: 'settings.gradle.kts',
    language: 'kotlin',
    category: 'Configuración',
    summary: 'Configuración de repositorios Google/Maven Central e inclusión del módulo :app.',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "LumenVitae"
include(":app")`,
  },
  {
    id: 'gradle-properties',
    path: 'gradle.properties',
    name: 'gradle.properties',
    language: 'properties',
    category: 'Configuración',
    summary: 'Opciones de memoria JVM y AndroidX requeridas para compilar el APK.',
    content: `org.gradle.jvmargs=-Xmx1536m -XX:MaxMetaspaceSize=512m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
kotlin.compiler.execution.strategy=in-process`,
  },
  {
    id: 'proguard-rules',
    path: 'app/proguard-rules.pro',
    name: 'proguard-rules.pro',
    language: 'properties',
    category: 'Configuración',
    summary: 'Reglas de conservación para Kotlin Serialization en compilaciones release.',
    content: `-keepattributes *Annotation*, InnerClasses
-dontnote kotlinx.serialization.AnnotationsKt
-keepclassmembers class kotlinx.serialization.json.** { *** Companion; }`,
  },
  {
    id: 'github-apk-workflow',
    path: '.github/workflows/build-apk.yml',
    name: 'build-apk.yml',
    language: 'yaml',
    category: 'Configuración',
    summary: 'Workflow automático de GitHub Actions que compila el archivo app-debug.apk en la nube sin instalar Android Studio.',
    content: `name: Compilar APK Lumen Vitae

on:
  push:
    branches: [ "main", "master" ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Descargar código
        uses: actions/checkout@v4

      - name: Configurar JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17

      - name: Configurar Android SDK
        uses: android-actions/setup-android@v3

      - name: Configurar Gradle 8.10
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.10.2'

      - name: Compilar APK Debug
        run: gradle assembleDebug

      - name: Subir APK compilado
        uses: actions/upload-artifact@v4
        with:
          name: lumen-vitae-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk`,
  },
  {
    id: 'ic-copy',
    path: 'app/src/main/res/drawable/ic_copy.xml',
    name: 'ic_copy.xml',
    language: 'xml',
    category: 'Permisos y UI',
    summary: 'Ícono vectorial ligero para el botón Copiar.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M16,1H4C2.9,1 2,1.9 2,3v14h2V3h12V1zM19,5H8C6.9,5 6,5.9 6,7v14c0,1.1 0.9,2 2,2h11c1.1,0 2,-0.9 2,-2V7C21,5.9 20.1,5 19,5zM19,21H8V7h11V21z" />
</vector>`,
  },
  {
    id: 'ic-share',
    path: 'app/src/main/res/drawable/ic_share.xml',
    name: 'ic_share.xml',
    language: 'xml',
    category: 'Permisos y UI',
    summary: 'Ícono vectorial ligero para el botón Compartir.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M18,16.08c-0.76,0 -1.44,0.3 -1.96,0.77L8.91,12.7c0.05,-0.23 0.09,-0.46 0.09,-0.7s-0.04,-0.47 -0.09,-0.7l7.05,-4.11c0.54,0.5 1.25,0.81 2.04,0.81 1.66,0 3,-1.34 3,-3s-1.34,-3 -3,-3 -3,1.34 -3,3c0,0.24 0.04,0.47 0.09,0.7L8.04,9.81C7.5,9.31 6.79,9 6,9c-1.66,0 -3,1.34 -3,3s1.34,3 3,3c0.79,0 1.5,-0.31 2.04,-0.81l7.12,4.16c-0.05,0.21 -0.08,0.43 -0.08,0.65 0,1.61 1.31,2.92 2.92,2.92s2.92,-1.31 2.92,-2.92 -1.31,-2.92 -2.92,-2.92z" />
</vector>`,
  },
  {
    id: 'ic-light-mode',
    path: 'app/src/main/res/drawable/ic_light_mode.xml',
    name: 'ic_light_mode.xml',
    language: 'xml',
    category: 'Permisos y UI',
    summary: 'Ícono vectorial ligero para activar modo claro.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M12,7c-2.76,0 -5,2.24 -5,5s2.24,5 5,5 5,-2.24 5,-5 -2.24,-5 -5,-5zM2,13h2c0.55,0 1,-0.45 1,-1s-0.45,-1 -1,-1H2c-0.55,0 -1,0.45 -1,1s0.45,1 1,1zM20,13h2c0.55,0 1,-0.45 1,-1s-0.45,-1 -1,-1h-2c-0.55,0 -1,0.45 -1,1s0.45,1 1,1zM11,2v2c0,0.55 0.45,1 1,1s1,-0.45 1,-1V2c0,-0.55 -0.45,-1 -1,-1s-1,0.45 -1,1zM11,20v2c0,0.55 0.45,1 1,1s1,-0.45 1,-1v-2c0,-0.55 -0.45,-1 -1,-1s-1,0.45 -1,1z" />
</vector>`,
  },
  {
    id: 'ic-dark-mode',
    path: 'app/src/main/res/drawable/ic_dark_mode.xml',
    name: 'ic_dark_mode.xml',
    language: 'xml',
    category: 'Permisos y UI',
    summary: 'Ícono vectorial ligero para activar modo oscuro.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M12,3c-4.97,0 -9,4.03 -9,9s4.03,9 9,9 9,-4.03 9,-9c0,-0.46 -0.04,-0.92 -0.1,-1.36 -0.98,1.37 -2.58,2.26 -4.4,2.26 -2.98,0 -5.4,-2.42 -5.4,-5.4 0,-1.81 0.89,-3.42 2.26,-4.4C12.92,3.04 12.46,3 12,3z" />
</vector>`,
  },
  {
    id: 'ic-bell-on',
    path: 'app/src/main/res/drawable/ic_bell_on.xml',
    name: 'ic_bell_on.xml',
    language: 'xml',
    category: 'Permisos y UI',
    summary: 'Ícono vectorial ligero para notificación activa.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M12,22c1.1,0 2,-0.9 2,-2h-4c0,1.1 0.9,2 2,2zM18,16v-5c0,-3.07 -1.64,-5.64 -4.5,-6.32V4c0,-0.83 -0.67,-1.5 -1.5,-1.5s-1.5,0.67 -1.5,1.5v0.68C7.63,5.36 6,7.92 6,11v5l-2,2v1h16v-1l-2,-2z" />
</vector>`,
  },
  {
    id: 'ic-bell-off',
    path: 'app/src/main/res/drawable/ic_bell_off.xml',
    name: 'ic_bell_off.xml',
    language: 'xml',
    category: 'Permisos y UI',
    summary: 'Ícono vectorial ligero para notificación desactivada.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M20,18.69L7.84,6.14 5.27,3.49 4,4.76l2.8,2.8v0.01c-0.52,0.99 -0.8,2.16 -0.8,3.42v5l-2,2v1h13.73l2,2L21,19.72l-1,-1.03zM12,22c1.11,0 2,-0.89 2,-2h-4c0,1.11 0.89,2 2,2zM18,11c0,-3.07 -1.64,-5.64 -4.5,-6.32V4c0,-0.83 -0.67,-1.5 -1.5,-1.5s-1.5,0.67 -1.5,1.5v0.68c-0.15,0.03 -0.29,0.08 -0.42,0.12l7.92,8.18V11z" />
</vector>`,
  },
];
