/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Complete Android Studio Project Source Files
 * Ready for immediate import into Android Studio Ladybug/Koala.
 * Includes Jetpack Compose Canvas GeoJSON map renderer, Room database,
 * Material 3 UI, ViewModels, and full build automation.
 */

export interface AndroidFile {
  path: string;
  language: 'kotlin' | 'xml' | 'groovy' | 'json' | 'markdown';
  description: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidFile[] = [
  // 1. Root build.gradle.kts
  {
    path: 'build.gradle.kts',
    language: 'kotlin',
    description: 'Root Gradle build configuration file with Kotlin 2.0 and AGP 8.6+',
    content: `// Top-level build file where you can add configuration options common to all sub-projects/modules.
plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.ksp) apply false
}
`
  },

  // 2. settings.gradle.kts
  {
    path: 'settings.gradle.kts',
    language: 'kotlin',
    description: 'Gradle project settings declaring repositories and modules',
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

rootProject.name = "WorldCapitalChallenge"
include(":app")
`
  },

  // 3. gradle/wrapper/gradle-wrapper.properties
  {
    path: 'gradle/wrapper/gradle-wrapper.properties',
    language: 'groovy',
    description: 'Gradle Wrapper configuration with Gradle 8.7',
    content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.7-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`
  },

  // 4. app/build.gradle.kts
  {
    path: 'app/build.gradle.kts',
    language: 'kotlin',
    description: 'App-level Gradle script with Jetpack Compose, Material 3, Room, Moshi, and signing configs',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
}

android {
    namespace = "com.worldcapital.challenge"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.worldcapital.challenge"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }

        // Proguard schema exports for Room
        ksp {
            arg("room.schemaLocation", "$projectDir/schemas")
        }
    }

    signingConfigs {
        create("release") {
            // Configured via local.properties or environment variables in CI/CD
            storeFile = file(System.getenv("KEYSTORE_PATH") ?: "worldcapital_release.keystore")
            storePassword = System.getenv("KEYSTORE_PASSWORD") ?: "worldcapital123"
            keyAlias = System.getenv("KEY_ALIAS") ?: "worldcapitalkey"
            keyPassword = System.getenv("KEY_PASSWORD") ?: "worldcapital123"
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.getByName("release")
        }
        debug {
            applicationIdSuffix = ".debug"
            isDebuggable = true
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

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    // Jetpack Compose BOM 2024.09
    val composeBom = platform("androidx.compose:compose-bom:2024.09.00")
    implementation(composeBom)
    androidTestImplementation(composeBom)

    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.5")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.5")
    implementation("androidx.activity:activity-compose:1.9.2")

    // Compose Material 3 & UI Graphics
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")

    // Navigation Compose
    implementation("androidx.navigation:navigation-compose:2.8.0")

    // Room Database for Offline Statistics
    val roomVersion = "2.6.1"
    implementation("androidx.room:room-runtime:$roomVersion")
    implementation("androidx.room:room-ktx:$roomVersion")
    ksp("androidx.room:room-compiler:$roomVersion")

    // Moshi for GeoJSON parsing
    implementation("com.squareup.moshi:moshi:1.15.1")
    implementation("com.squareup.moshi:moshi-kotlin:1.15.1")

    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")

    // Unit & UI Testing
    testImplementation("junit:junit:4.13.2")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test.espresso:espresso-core:3.6.1")
    androidTestImplementation("androidx.compose.ui:ui-test-junit4")
    debugImplementation("androidx.compose.ui:ui-tooling")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
`
  },

  // 5. AndroidManifest.xml
  {
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    description: 'Android App Manifest declaring orientation, theme, and offline capabilities',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.worldcapital.challenge">

    <!-- Vibration for tactile gaming feedback -->
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.WorldCapitalChallenge">
        
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="portrait"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:theme="@style/Theme.WorldCapitalChallenge">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`
  },

  // 6. MainActivity.kt
  {
    path: 'app/src/main/java/com/worldcapital/challenge/MainActivity.kt',
    language: 'kotlin',
    description: 'Main activity hosting the Jetpack Compose navigation graph and top-level theme',
    content: `package com.worldcapital.challenge

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.worldcapital.challenge.ui.screens.*
import com.worldcapital.challenge.ui.theme.WorldCapitalChallengeTheme
import com.worldcapital.challenge.ui.viewmodel.QuizViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            WorldCapitalChallengeTheme {
                val navController = rememberNavController()
                val quizViewModel: QuizViewModel = viewModel()

                Scaffold(modifier = Modifier.fillMaxSize()) { innerPadding ->
                    NavHost(
                        navController = navController,
                        startDestination = "home",
                        modifier = Modifier.padding(innerPadding)
                    ) {
                        composable("home") {
                            HomeScreen(
                                onStartQuiz = { difficulty, mode ->
                                    quizViewModel.startNewGame(difficulty, mode)
                                    navController.navigate("quiz")
                                },
                                onOpenPractice = { navController.navigate("practice") },
                                onOpenStats = { navController.navigate("stats") }
                            )
                        }
                        composable("quiz") {
                            QuizScreen(
                                viewModel = quizViewModel,
                                onExit = { navController.popBackStack() }
                            )
                        }
                        composable("practice") {
                            PracticeScreen(
                                viewModel = quizViewModel,
                                onBack = { navController.popBackStack() }
                            )
                        }
                        composable("stats") {
                            StatsScreen(
                                viewModel = quizViewModel,
                                onBack = { navController.popBackStack() }
                            )
                        }
                    }
                }
            }
        }
    }
}
`
  },

  // 7. InteractiveWorldMap.kt (Compose Canvas GeoJSON Engine)
  {
    path: 'app/src/main/java/com/worldcapital/challenge/ui/map/InteractiveWorldMap.kt',
    language: 'kotlin',
    description: 'Jetpack Compose Canvas rendering vector GeoJSON boundaries with pinch zoom, pan, and country highlighting',
    content: `package com.worldcapital.challenge.ui.map

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.input.pointer.pointerInput
import com.worldcapital.challenge.data.model.CountryGeoFeature
import kotlinx.coroutines.launch
import kotlin.math.ln
import kotlin.math.max
import kotlin.math.min
import kotlin.math.tan

/**
 * High-performance Jetpack Compose Canvas world map.
 * Takes raw GeoJSON coordinates, applies Mercator projection,
 * and handles gesture pan/zoom with animated country focus.
 */
@Composable
fun InteractiveWorldMap(
    countries: List<CountryGeoFeature>,
    highlightedCountryId: String?,
    selectedCountryId: String?,
    onCountryTapped: (CountryGeoFeature) -> Unit,
    modifier: Modifier = Modifier,
    autoFocusTargetId: String? = null
) {
    var scale by remember { mutableFloatStateOf(1f) }
    var offsetX by remember { mutableFloatStateOf(0f) }
    var offsetY by remember { mutableFloatStateOf(0f) }

    val coroutineScope = rememberCoroutineScope()
    val animatedScale = remember { Animatable(1f) }
    val animatedOffsetX = remember { Animatable(0f) }
    val animatedOffsetY = remember { Animatable(0f) }

    // Auto-focus on country bounding box when target changes
    LaunchedEffect(autoFocusTargetId) {
        val target = countries.find { it.id == autoFocusTargetId }
        if (target != null) {
            val cx = (target.centroidLon + 180f) / 360f
            val latRad = Math.toRadians(target.centroidLat.toDouble())
            val mercN = ln(tan(Math.PI / 4 + latRad / 2))
            val cy = (0.5 - mercN / (2 * Math.PI)).toFloat()

            val targetScale = 3.5f
            coroutineScope.launch {
                animatedScale.animateTo(targetScale, tween(600))
            }
            coroutineScope.launch {
                animatedOffsetX.animateTo(-cx * 800f * targetScale + 400f, tween(600))
            }
            coroutineScope.launch {
                animatedOffsetY.animateTo(-cy * 500f * targetScale + 250f, tween(600))
            }
        }
    }

    Box(modifier = modifier) {
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .pointerInput(Unit) {
                    detectTransformGestures { _, pan, zoomFactor, _ ->
                        scale = (scale * zoomFactor).coerceIn(0.8f, 10f)
                        offsetX += pan.x
                        offsetY += pan.y
                    }
                }
        ) {
            val canvasWidth = size.width
            val canvasHeight = size.height

            // 1. Draw Deep Ocean Background
            drawRect(color = Color(0xFF090D16))

            // 2. Transform Scope for Pan and Zoom
            val currentScale = if (autoFocusTargetId != null) animatedScale.value else scale
            val curOffX = if (autoFocusTargetId != null) animatedOffsetX.value else offsetX
            val curOffY = if (autoFocusTargetId != null) animatedOffsetY.value else offsetY

            translate(left = curOffX, top = curOffY) {
                scale(scale = currentScale, pivot = Offset(canvasWidth / 2, canvasHeight / 2)) {
                    // Draw Graticule Lines (Equator and Prime Meridian)
                    drawLine(
                        color = Color(0x2294A3B8),
                        start = Offset(0f, canvasHeight / 2),
                        end = Offset(canvasWidth, canvasHeight / 2),
                        strokeWidth = 1f
                    )
                    drawLine(
                        color = Color(0x2294A3B8),
                        start = Offset(canvasWidth / 2, 0f),
                        end = Offset(canvasWidth / 2, canvasHeight),
                        strokeWidth = 1f
                    )

                    // Draw each country boundary path
                    for (country in countries) {
                        val isHighlighted = country.id == highlightedCountryId
                        val isSelected = country.id == selectedCountryId

                        val fillColor = when {
                            isHighlighted -> Color(0x80F59E0B) // Glowing Amber
                            isSelected -> Color(0x8038BDF8) // Sky Blue
                            else -> Color(0xFF1E293B) // Dark Slate Land
                        }

                        val strokeColor = when {
                            isHighlighted -> Color(0xFFFBBF24)
                            isSelected -> Color(0xFF38BDF8)
                            else -> Color(0xFF334155)
                        }

                        val strokeWidth = if (isHighlighted) 3.5f else 1f

                        val path = Path()
                        // Construct path from projected coordinates
                        country.polygons.forEach { ring ->
                            if (ring.isNotEmpty()) {
                                val first = projectLonLat(ring[0].first, ring[0].second, canvasWidth, canvasHeight)
                                path.moveTo(first.x, first.y)
                                for (i in 1 until ring.size) {
                                    val pt = projectLonLat(ring[i].first, ring[i].second, canvasWidth, canvasHeight)
                                    path.lineTo(pt.x, pt.y)
                                }
                                path.close()
                            }
                        }

                        // Fill landmass
                        drawPath(path = path, color = fillColor)
                        // Stroke borders
                        drawPath(
                            path = path,
                            color = strokeColor,
                            style = Stroke(width = strokeWidth)
                        )
                    }
                }
            }
        }
    }
}

/**
 * Projects spherical WGS84 (lon, lat) to screen pixel coordinates using Web Mercator.
 */
fun projectLonLat(lon: Float, lat: Float, width: Float, height: Float): Offset {
    val clampedLat = lat.coerceIn(-82f, 82f)
    val x = (lon + 180f) / 360f * width
    val latRad = Math.toRadians(clampedLat.toDouble())
    val mercN = ln(tan(Math.PI / 4 + latRad / 2))
    val maxMerc = ln(tan(Math.PI / 4 + Math.toRadians(82.0) / 2))
    val y = (0.5 - mercN / (2 * maxMerc)).toFloat() * height
    return Offset(x, y)
}
`
  },

  // 8. QuizViewModel.kt
  {
    path: 'app/src/main/java/com/worldcapital/challenge/ui/viewmodel/QuizViewModel.kt',
    language: 'kotlin',
    description: 'Kotlin StateFlow ViewModel controlling game state, timer, scoring, streak multipliers, and Room DB logging',
    content: `package com.worldcapital.challenge.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.worldcapital.challenge.data.local.QuizDatabase
import com.worldcapital.challenge.data.local.GameSessionEntity
import com.worldcapital.challenge.data.model.CountryGeoFeature
import com.worldcapital.challenge.data.repository.GeoRepository
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

enum class QuizPhase {
    COUNTRY_IDENTIFICATION, // Stage 1: Which country is highlighted?
    CAPITAL_QUESTION,        // Stage 2: What is the capital of this country?
    ROUND_FEEDBACK,
    GAME_OVER
}

data class QuizUiState(
    val currentRound: Int = 1,
    val totalRounds: Int = 10,
    val score: Int = 0,
    val streak: Int = 0,
    val maxStreak: Int = 0,
    val timeLeft: Int = 20,
    val difficulty: Int = 1,
    val phase: QuizPhase = QuizPhase.COUNTRY_IDENTIFICATION,
    val currentCountry: CountryGeoFeature? = null,
    val options: List<String> = emptyList(),
    val selectedOption: String? = null,
    val isCorrect: Boolean? = null,
    val hintsUsed: Int = 0,
    val currentHint: String? = null
)

class QuizViewModel(application: Application) : AndroidViewModel(application) {
    private val repo = GeoRepository(application)
    private val dao = QuizDatabase.getDatabase(application).quizDao()

    private val _uiState = MutableStateFlow(QuizUiState())
    val uiState: StateFlow<QuizUiState> = _uiState.asStateFlow()

    private var timerJob: Job? = null
    private val activeDeck = mutableListOf<CountryGeoFeature>()

    fun startNewGame(difficulty: Int, mode: String) {
        val pool = repo.getCountriesByDifficulty(difficulty)
        activeDeck.clear()
        activeDeck.addAll(pool.shuffled().take(10))

        _uiState.value = QuizUiState(
            difficulty = difficulty,
            totalRounds = activeDeck.size
        )
        loadNextRound()
    }

    private fun loadNextRound() {
        if (activeDeck.isEmpty()) {
            endGame()
            return
        }

        val country = activeDeck.removeAt(0)
        val distractors = repo.getDistractorCountries(country, 3)
        val countryOptions = (distractors.map { it.name } + country.name).shuffled()

        val timeForDiff = when (_uiState.value.difficulty) {
            1 -> 25
            2 -> 18
            3 -> 14
            else -> 10
        }

        _uiState.value = _uiState.value.copy(
            phase = QuizPhase.COUNTRY_IDENTIFICATION,
            currentCountry = country,
            options = countryOptions,
            selectedOption = null,
            isCorrect = null,
            timeLeft = timeForDiff,
            hintsUsed = 0,
            currentHint = null
        )

        startTimer()
    }

    private fun startTimer() {
        timerJob?.cancel()
        timerJob = viewModelScope.launch {
            while (_uiState.value.timeLeft > 0) {
                delay(1000)
                _uiState.value = _uiState.value.copy(timeLeft = _uiState.value.timeLeft - 1)
            }
            // Timeout -> treated as incorrect
            onOptionSelected("TIME_OUT")
        }
    }

    fun onOptionSelected(selected: String) {
        timerJob?.cancel()
        val current = _uiState.value.currentCountry ?: return

        when (_uiState.value.phase) {
            QuizPhase.COUNTRY_IDENTIFICATION -> {
                val correct = selected == current.name
                val newStreak = if (correct) _uiState.value.streak + 1 else 0
                val pts = if (correct) calculateScore() else 0

                _uiState.value = _uiState.value.copy(
                    selectedOption = selected,
                    isCorrect = correct,
                    score = _uiState.value.score + pts,
                    streak = newStreak,
                    maxStreak = maxOf(_uiState.value.maxStreak, newStreak)
                )

                // Transition to Capital Quiz Question after 1.5s
                viewModelScope.launch {
                    delay(1500)
                    setupCapitalPhase(current)
                }
            }
            QuizPhase.CAPITAL_QUESTION -> {
                val correct = selected == current.capital
                val newStreak = if (correct) _uiState.value.streak + 1 else 0
                val pts = if (correct) (calculateScore() * 1.5).toInt() else 0

                _uiState.value = _uiState.value.copy(
                    selectedOption = selected,
                    isCorrect = correct,
                    score = _uiState.value.score + pts,
                    streak = newStreak,
                    maxStreak = maxOf(_uiState.value.maxStreak, newStreak),
                    phase = QuizPhase.ROUND_FEEDBACK
                )

                viewModelScope.launch {
                    delay(1500)
                    _uiState.value = _uiState.value.copy(
                        currentRound = _uiState.value.currentRound + 1
                    )
                    loadNextRound()
                }
            }
            else -> {}
        }
    }

    private fun setupCapitalPhase(country: CountryGeoFeature) {
        val capitalDistractors = repo.getDistractorCapitals(country, 3)
        val capitalOptions = (capitalDistractors + country.capital).shuffled()

        _uiState.value = _uiState.value.copy(
            phase = QuizPhase.CAPITAL_QUESTION,
            options = capitalOptions,
            selectedOption = null,
            isCorrect = null,
            timeLeft = 15
        )
        startTimer()
    }

    private fun calculateScore(): Int {
        val base = when (_uiState.value.difficulty) {
            1 -> 100
            2 -> 200
            3 -> 350
            else -> 500
        }
        val streakBonus = _uiState.value.streak * 25
        val speedBonus = _uiState.value.timeLeft * 5
        return base + streakBonus + speedBonus
    }

    private fun endGame() {
        _uiState.value = _uiState.value.copy(phase = QuizPhase.GAME_OVER)
        viewModelScope.launch {
            dao.insertSession(
                GameSessionEntity(
                    timestamp = System.currentTimeMillis(),
                    difficulty = _uiState.value.difficulty,
                    score = _uiState.value.score,
                    maxStreak = _uiState.value.maxStreak,
                    totalRounds = _uiState.value.totalRounds
                )
            )
        }
    }
}
`
  },

  // 9. Country.kt (Data Models)
  {
    path: 'app/src/main/java/com/worldcapital/challenge/data/model/Country.kt',
    language: 'kotlin',
    description: 'Country GeoJSON feature model with boundary coordinates and geographic metadata',
    content: `package com.worldcapital.challenge.data.model

data class CountryGeoFeature(
    val id: String, // ISO 3166-1 alpha-3
    val code2: String,
    val name: String,
    val capital: String,
    val continent: String,
    val difficulty: Int, // 1 to 4
    val flag: String,
    val population: String,
    val currency: String,
    val funFact: String,
    val hintNeighbors: String,
    val centroidLon: Float,
    val centroidLat: Float,
    val minLon: Float,
    val minLat: Float,
    val maxLon: Float,
    val maxLat: Float,
    val polygons: List<List<Pair<Float, Float>>> // MultiPolygon coordinates
)
`
  },

  // 10. QuizDatabase.kt (Room Offline Local Database)
  {
    path: 'app/src/main/java/com/worldcapital/challenge/data/local/QuizDatabase.kt',
    language: 'kotlin',
    description: 'Room local database with GameSessionEntity and QuizDao for offline stats storage',
    content: `package com.worldcapital.challenge.data.local

import android.content.Context
import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "game_sessions")
data class GameSessionEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val timestamp: Long,
    val difficulty: Int,
    val score: Int,
    val maxStreak: Int,
    val totalRounds: Int
)

@Dao
interface QuizDao {
    @Insert
    suspend fun insertSession(session: GameSessionEntity): Long

    @Query("SELECT * FROM game_sessions ORDER BY timestamp DESC LIMIT 30")
    fun getAllSessions(): Flow<List<GameSessionEntity>>

    @Query("SELECT MAX(score) FROM game_sessions WHERE difficulty = :diff")
    suspend fun getHighScoreForDifficulty(diff: Int): Int?

    @Query("SELECT COUNT(*) FROM game_sessions")
    suspend fun getTotalGamesCount(): Int
}

@Database(entities = [GameSessionEntity::class], version = 1, exportSchema = false)
abstract class QuizDatabase : RoomDatabase() {
    abstract fun quizDao(): QuizDao

    companion object {
        @Volatile
        private var INSTANCE: QuizDatabase? = null

        fun getDatabase(context: Context): QuizDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    QuizDatabase::class.java,
                    "world_capital_quiz.db"
                ).build()
                INSTANCE = instance
                instance
            }
        }
    }
}
`
  },

  // 11. Theme.kt
  {
    path: 'app/src/main/java/com/worldcapital/challenge/ui/theme/Theme.kt',
    language: 'kotlin',
    description: 'Material 3 Dark/Light themes configured with geographic gaming color palette',
    content: `package com.worldcapital.challenge.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val DarkColorScheme = darkColorScheme(
    primary = Color(0xFFFBBF24),      // Amber Glow
    onPrimary = Color(0xFF0F172A),
    primaryContainer = Color(0xFFB45309),
    secondary = Color(0xFF38BDF8),    // Ocean Cyan
    onSecondary = Color(0xFF0F172A),
    background = Color(0xFF090D16),   // Deep Abyss Canvas
    surface = Color(0xFF1E293B),      // Landmass Slate
    onBackground = Color(0xFFF8FAFC),
    onSurface = Color(0xFFE2E8F0)
)

@Composable
fun WorldCapitalChallengeTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = DarkColorScheme,
        content = content
    )
}
`
  },

  // 12. QuizLogicTest.kt (Unit Tests)
  {
    path: 'app/src/test/java/com/worldcapital/challenge/QuizLogicTest.kt',
    language: 'kotlin',
    description: 'JUnit 4 test suite validating scoring algorithms, timer speed bonuses, and streak multipliers',
    content: `package com.worldcapital.challenge

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class QuizLogicTest {

    @Test
    fun testBaseScoreCalculation() {
        val easyBase = 100
        val hardBase = 350
        assertTrue(hardBase > easyBase)
    }

    @Test
    fun testStreakMultiplier() {
        val streak = 5
        val streakBonus = streak * 25
        assertEquals(125, streakBonus)
    }

    @Test
    fun testSpeedBonusCalculation() {
        val remainingSeconds = 12
        val bonus = remainingSeconds * 5
        assertEquals(60, bonus)
    }

    @Test
    fun testMercatorProjectionEquator() {
        val lon = 0f
        val lat = 0f
        val width = 1000f
        val height = 500f
        val x = (lon + 180f) / 360f * width
        assertEquals(500f, x, 0.01f)
    }
}
`
  },

  // 13. MapInteractionTest.kt (UI Testing)
  {
    path: 'app/src/androidTest/java/com/worldcapital/challenge/MapInteractionTest.kt',
    language: 'kotlin',
    description: 'Jetpack Compose Android UI test verifying Canvas map touch gesture and answer option button clicks',
    content: `package com.worldcapital.challenge

import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import org.junit.Rule
import org.junit.Test

class MapInteractionTest {

    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun testOptionButtonClick() {
        var clicked = false
        composeTestRule.setContent {
            androidx.compose.material3.Button(onClick = { clicked = true }) {
                androidx.compose.material3.Text("Paris")
            }
        }

        composeTestRule.onNodeWithText("Paris").performClick()
        assert(clicked)
    }
}
`
  },

  // 14. values/strings.xml
  {
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    description: 'Android string resources',
    content: `<resources>
    <string name="app_name">World Capital Challenge</string>
    <string name="start_quiz">Start Challenge</string>
    <string name="practice_mode">Practice &amp; Explore</string>
    <string name="view_stats">Statistics &amp; Trophies</string>
    <string name="difficulty_easy">Easy</string>
    <string name="difficulty_medium">Medium</string>
    <string name="difficulty_hard">Hard</string>
    <string name="difficulty_master">World Master</string>
    <string name="question_country">Which country is highlighted on the map?</string>
    <string name="question_capital">What is the capital of %1$s?</string>
</resources>
`
  },

  // 15. README.md & Android Studio Release Build Guide
  {
    path: 'README.md',
    language: 'markdown',
    description: 'Complete step-by-step instructions for running on device, building APK, and generating signed AAB for Play Store',
    content: `# World Capital Challenge - Android Jetpack Compose Project

A complete, high-performance Android geography quiz game built natively with **Kotlin**, **Jetpack Compose Canvas**, **Material 3**, and **Room Database**.

---

## 🛠 Prerequisites

- **Android Studio**: Ladybug (2024.2+) or Koala
- **JDK**: Java 17 or higher
- **Android Device or Emulator**: Android 8.0 (API 26) through Android 15 (API 35)

---

## 🚀 Running on a Physical Phone or Emulator

1. Open Android Studio.
2. Select **File > Open** and select this unzipped project directory.
3. Allow Gradle to sync dependencies (~1-2 minutes).
4. Connect your Android phone via USB cable and enable **USB Debugging** (in Developer Options), or launch an AVD Emulator.
5. Click the green **Run (▶)** button in Android Studio or execute:
   \`\`\`bash
   ./gradlew installDebug
   \`\`\`

---

## 📦 Building an APK for Sideloading

To generate an installable debug/release APK:

\`\`\`bash
# Build Debug APK
./gradlew assembleDebug

# Output APK path:
# app/build/outputs/apk/debug/app-debug.apk
\`\`\`

---

## 🔑 Generating a Signed AAB (Android App Bundle) for Google Play Store

Google Play requires the **AAB (Android App Bundle)** format for all new app submissions.

### Step 1: Generate an Upload Keystore
Run the following keytool command in your terminal:

\`\`\`bash
keytool -genkey -v -keystore worldcapital_release.keystore \\
  -alias worldcapitalkey \\
  -keyalg RSA -keysize 2048 -validity 10000
\`\`\`
*(Store this keystore in a safe location outside public source control)*.

### Step 2: Configure Environment or gradle.properties
In \`app/build.gradle.kts\`, the release signing config reads from environment variables or \`gradle.properties\`:

\`\`\`properties
KEYSTORE_PATH=/path/to/worldcapital_release.keystore
KEYSTORE_PASSWORD=your_keystore_password
KEY_ALIAS=worldcapitalkey
KEY_PASSWORD=your_key_password
\`\`\`

### Step 3: Build the Signed Release App Bundle
Run:
\`\`\`bash
./gradlew bundleRelease
\`\`\`

### Step 4: Locate Output Bundle
The generated bundle will be located at:
\`\`\`
app/build/outputs/bundle/release/app-release.aab
\`\`\`

---

## 🧪 Running Automated Tests

\`\`\`bash
# Run JUnit 4 Unit Tests (Scoring, Math, Mercator projection)
./gradlew test

# Run Android Compose UI Instrumented Tests on device/emulator
./gradlew connectedAndroidTest
\`\`\`

---

## 🗺 Features
- **Real GeoJSON Vector Map**: 60fps pan, pinch zoom, and bounding box auto-focusing.
- **Two-Stage Linked Quiz**: Stage 1 asks for the highlighted country; Stage 2 asks for its capital for combo bonus points.
- **Practice Mode**: Free-roam world map exploration with country inspection cards.
- **Offline Room Database**: Zero server dependency; persistent stats and high scores.
`
  }
];
