package expo.modules.backgroundremover

import android.graphics.Bitmap
import android.net.Uri
import com.google.android.gms.common.moduleinstall.ModuleInstall
import com.google.android.gms.common.moduleinstall.ModuleInstallRequest
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.segmentation.subject.SubjectSegmentation
import com.google.mlkit.vision.segmentation.subject.SubjectSegmenterOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.UUID
import kotlin.math.max
import kotlin.math.roundToInt

private const val MAX_SIDE = 1600
private const val ERROR_CODE = "ERR_BACKGROUND_REMOVAL"

class BackgroundRemoverModule : Module() {
  private val segmenter by lazy {
    SubjectSegmentation.getClient(SubjectSegmenterOptions.Builder().enableForegroundBitmap().build())
  }

  override fun definition() = ModuleDefinition {
    Name("BackgroundRemover")

    /* Asks Google Play to download the model early, since the manifest tag clashes with expo-dev-client */
    OnCreate {
      val context = appContext.reactContext ?: return@OnCreate
      ModuleInstall.getClient(context).installModules(ModuleInstallRequest.newBuilder().addApi(segmenter).build())
    }

    AsyncFunction("removeBackground") { photoUri: String, promise: Promise ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      val image = InputImage.fromFilePath(context, Uri.parse(photoUri))

      segmenter.process(image)
        .addOnSuccessListener { result ->
          try {
            val foreground = result.foregroundBitmap
              ?: return@addOnSuccessListener promise.reject(ERROR_CODE, "No subject found", null)
            promise.resolve(save(foreground, context.cacheDir))
          } catch (error: Throwable) {
            promise.reject(ERROR_CODE, error.message, error)
          }
        }
        .addOnFailureListener { error -> promise.reject(ERROR_CODE, error.message, error) }
    }
  }

  /* Writes a transparent PNG, reduced so storage and backups stay small */
  private fun save(bitmap: Bitmap, folder: File): String {
    val scale = minOf(1f, MAX_SIDE.toFloat() / max(bitmap.width, bitmap.height))
    val resized = Bitmap.createScaledBitmap(
      bitmap,
      (bitmap.width * scale).roundToInt(),
      (bitmap.height * scale).roundToInt(),
      true,
    )
    val file = File(folder, "cutout-${UUID.randomUUID()}.png")
    file.outputStream().use { resized.compress(Bitmap.CompressFormat.PNG, 100, it) }
    return Uri.fromFile(file).toString()
  }
}
