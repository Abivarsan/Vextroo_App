<?php

namespace App\Domain\Shared\ViewModels;

use Illuminate\Contracts\Support\Arrayable;
use JsonSerializable;
use ReflectionClass;
use ReflectionMethod;

abstract class ViewModel implements Arrayable, JsonSerializable
{
    public function toArray(): array
    {
        $class = new ReflectionClass($this);
        $methods = $class->getMethods(ReflectionMethod::IS_PUBLIC);

        $data = [];

        foreach ($methods as $method) {
            if ($method->isStatic() || $method->getNumberOfParameters() > 0) {
                continue;
            }

            $name = $method->getName();

            if (in_array($name, ['toArray', 'jsonSerialize', '__construct'])) {
                continue;
            }

            $data[$name] = $this->{$name}();
        }

        return $data;
    }

    public function jsonSerialize(): mixed
    {
        return $this->toArray();
    }
}
