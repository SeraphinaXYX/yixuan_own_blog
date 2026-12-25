---
title: My first training about PHP and SQL
description: training example
type: knowledge
category: web
pubDate: Dec 25 2026
updatedDate: Dec 25 2026
---
一：PHP配置框架

```
1:先下载php并且配置，再用下面的代码进行检测：
php -v
php -m
#输出应该包含下面两个：
extension_dir = "C:\php\ext"
extension=pdo_sqlite
2：然后打开powershell把该存在的文件都放入里面
mkdir internship-notes
cd internship-notes
mkdir public
#这些是有层级的生成文件
3：然后再在vscode里面写文件里面真正需要的内容
?<php
$company = 'Google';
echo 'I plan to apply for'.$company;
#保存之后再运行：
php -S 127.0.0.1:8000 -t public
然后理论上就能在 127.0.0.1：8000上面看到我写的那串文字。
只不过如果不是默认的这些命名，我们就应该在后面加上一些内容。
#eg: 127.0.01:8000/test.php,
#不然会被默认为index.php.

```

![the default name](/uploads/屏幕截图-2026-12-25-202202.png)

二：SQL数据库支撑（这里只是介绍SQL）

```
CREATE TABLE IF NOT EXITST applivsyiond(
  id INTEGER PRIMARY KEY,
  company TEXT NOT NULL
);
INSERT INTO applications (company) VALUES ('Keppel');
SELECT id, company FROM applications ORDER BY id DESC;
#前面的三条分别是三个SQL经常出现的情况：
1：CREATE TABLE --- 创建表
2：INSERT INTO ---新增数据
3：SELECT --- 查询数据（按照某种顺序）
```

三：连接数据库

* `new PDO(...)`：创建数据库连接对象，并把它存进 `$db` 变量。`sqlite:` 表明要连接 SQLite；
* `__DIR__`：当前 PHP 文件所在的目录，即 public。`dirname(__DIR__)` 取上一级目录。
* `$db->setAttribute(...)`：配置数据库错误处理方式，数据库操作失败时抛出异常，便于开发时排查。
* `$db->exec(...)`：让 PHP 把括号里的 SQL 语句交给 SQLite 执行，从而创建 applications 表。
* `echo`：输出测试成功提示

```
<?php
$db = new PDO('sqlite:' . dirname(__DIR__) . '/notes.sqlite');
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$db->exec('CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY,
    company TEXT NOT NULL
)');
echo 'get prepared';
```

四：保存并显示公司

加上了PHP以及SQLite结合，并且把 html 写出来。

```
<?php
$db = new PDO('sqlite:' . dirname(__DIR__) . '/notes.sqlite');
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$db->exec('CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY,
    company TEXT NOT NULL
)');

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = $_POST['company'] ?? '';
    $company = is_string($input) ? trim($input) : '';
    if ($company === '') {
        $error = 'Please type the company name:';
    } else {
        $stmt = $db->prepare('INSERT INTO applications (company) VALUES (?)');
        $stmt->execute([$company]);
        header('Location: /', true, 303);
        exit;
    }
}
$rows = $db->query('SELECT company FROM applications ORDER BY id DESC');
?>
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>internship-notes</title>
<h1>internship notebook</h1>
<form method="post">
    <label>company name <input name="company" required></label>
    <button type="submit">safe</button>
</form>
<p><?= $error ?></p>
<ul>
<?php foreach ($rows as $row) { ?>
    <li><?= htmlspecialchars($row['company'], ENT_QUOTES, 'UTF-8') ?></li>
<?php } ?>
</ul>
</html>
```
