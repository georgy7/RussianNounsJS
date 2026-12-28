function printMemoryUsage(message) {
    Println();
    if (message) {
        Println(message);
    }
    var memory = MemoryInfo();
    var used = memory.total - memory.remaining;
    Println("Used: " + Math.round(used / 1024) + ' KiB (' + Math.round(used / memory.total * 1000)/10 + '%)');
}

printMemoryUsage();

Include('CP866.JS');
Include('RUSNOUNS.JS');

printMemoryUsage('Include RussianNounsJS');

var rne = new RussianNouns.Engine();

printMemoryUsage('new RussianNouns.Engine()');

var Gender = RussianNouns.Gender;
var Case = RussianNouns.Case;
var Lemma = RussianNouns.Lemma;

var mountain = RussianNouns.createLemma({
    text: 'гора',
    gender: Gender.FEMININE
});

puts(rne.decline(mountain, 5).join(', '));

printMemoryUsage();
