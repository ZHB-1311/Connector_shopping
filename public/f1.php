<?php
// diagnose_composer.php
$basePath = '/www/wwwroot/test.dzyjzj.com';

echo "=== Composer 自动加载诊断 ===\n\n";

// 1. 检查 autoload.php
$autoloadFile = $basePath . '/vendor/autoload.php';
echo "1. vendor/autoload.php:\n";
if (file_exists($autoloadFile)) {
    echo "✅ 文件存在\n";
    // 查看文件大小
    echo "   大小: " . filesize($autoloadFile) . " 字节\n";
    
    // 检查文件内容
    $content = file_get_contents($autoloadFile);
    if (strpos($content, 'ComposerAutoloaderInit') !== false) {
        echo "✅ 是有效的 Composer 自动加载文件\n";
    }
} else {
    echo "❌ 文件不存在\n";
}

// 2. 加载 autoload.php
echo "\n2. 尝试加载 autoload.php:\n";
if (file_exists($autoloadFile)) {
    require_once $autoloadFile;
    echo "✅ 加载成功\n";
} else {
    echo "❌ 无法加载\n";
}

// 3. 检查腾讯云包
echo "\n3. 检查腾讯云包:\n";
$packages = [
    'vendor/tencentcloud/tencentcloud-sdk-php',
    'vendor/TencentCloud',
];

foreach ($packages as $package) {
    $path = $basePath . '/' . $package;
    if (is_dir($path)) {
        echo "✅ {$package} 目录存在\n";
        
        // 检查关键文件
        if ($package === 'vendor/tencentcloud/tencentcloud-sdk-php') {
            $credentialFile = $path . '/src/TencentCloud/Common/Credential.php';
        } else {
            $credentialFile = $path . '/Common/Credential.php';
        }
        
        if (file_exists($credentialFile)) {
            echo "   ✅ Credential.php 存在\n";
        } else {
            echo "   ❌ Credential.php 不存在\n";
        }
    } else {
        echo "❌ {$package} 目录不存在\n";
    }
}

// 4. 检查类映射
echo "\n4. 检查 Composer 类映射:\n";
$classmapFile = $basePath . '/vendor/composer/autoload_classmap.php';
if (file_exists($classmapFile)) {
    echo "✅ autoload_classmap.php 存在\n";
    
    // 查看是否包含腾讯云类
    $classmap = include $classmapFile;
    $tencentClasses = array_filter(array_keys($classmap), function($className) {
        return strpos($className, 'TencentCloud\\') === 0;
    });
    
    if (count($tencentClasses) > 0) {
        echo "✅ 找到 " . count($tencentClasses) . " 个腾讯云类\n";
        echo "   示例: " . current($tencentClasses) . "\n";
    } else {
        echo "❌ 未找到腾讯云类\n";
    }
} else {
    echo "❌ autoload_classmap.php 不存在\n";
}

// 5. 测试类加载
echo "\n5. 测试类加载:\n";
if (file_exists($autoloadFile)) {
    require_once $autoloadFile;
    
    $testClasses = [
        'TencentCloud\\Common\\Credential',
        'TencentCloud\\Common\\AbstractClient',
        'TencentCloud\\Sms\\V20210111\\SmsClient',
    ];
    
    foreach ($testClasses as $className) {
        echo "   " . $className . ": ";
        if (class_exists($className, false)) {
            echo "✅ (已加载)\n";
        } elseif (class_exists($className)) {
            echo "✅ (可加载)\n";
        } else {
            echo "❌ (不可加载)\n";
            
            // 尝试查找文件
            $relativePath = str_replace('TencentCloud\\', '', $className);
            $filePath = $basePath . '/vendor/tencentcloud/tencentcloud-sdk-php/src/TencentCloud/' . 
                       str_replace('\\', '/', $relativePath) . '.php';
            echo "     查找文件: " . $filePath . "\n";
            echo "     文件存在: " . (file_exists($filePath) ? '✅' : '❌') . "\n";
        }
    }
}

echo "\n=== 诊断完成 ===\n";