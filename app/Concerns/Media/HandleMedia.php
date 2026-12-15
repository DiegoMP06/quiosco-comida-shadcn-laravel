<?php

namespace App\Concerns\Media;

use Illuminate\Http\Request;
use Spatie\MediaLibrary\HasMedia;

trait HandleMedia
{
    protected function storeMedia(
        HasMedia $model,
        Request $request,
        string $field,
        string $collection = 'default',
    ): void {
        if (! $request->hasFile($field)) {
            return;
        }

        $files = $request->file($field);

        if (is_array($files)) {
            foreach ($files as $file) {
                $model->addMedia($file)->toMediaCollection($collection);
            }

            return;
        }

        $model->addMedia($files)->toMediaCollection($collection);
    }

    protected function updateMedia(
        HasMedia $model,
        Request $request,
        string $field,
        string $collection = 'default',
    ): void {
        if (! $request->hasFile($field)) {
            return;
        }

        $this->deleteMedia($model, $collection);
        $this->storeMedia($model, $request, $field, $collection);
    }

    protected function deleteMedia(
        HasMedia $model,
        string $collection = 'default',
        array|int|null $mediaIds = null,
    ): void {
        if ($mediaIds === null) {
            $model->clearMediaCollection($collection);

            return;
        }

        $ids = is_array($mediaIds) ? $mediaIds : [$mediaIds];

        if (empty($ids)) {
            return;
        }

        $model
            ->media()
            ->where('collection_name', $collection)
            ->whereIn('id', $ids)
            ->get()
            ->each->delete();
    }
}
