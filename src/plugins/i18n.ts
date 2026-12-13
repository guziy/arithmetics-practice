
import {getBrowserLocale} from '../util/i18n/get-browser-locale'
import {supportedLocalesInclude} from '../util/i18n/supported-locales'
import { createI18n } from 'vue-i18n'

const messages = {
  'fr': {
         'app_name': 'Arithmétique',
         'app_tagline': 'Entraîne-toi, un calcul à la fois',
         'hello': 'Salut',
         'guest': 'Invité',
         'pls_enter_your_name': 'Entrez votre nom SVP',
         'lets_do_few_exercises': 'faisons quelques exercices',
         'lets_do_few': 'faisons quelques',
         'exercises': 'exercices',
         'yes_lets_start': 'Oui, on commence',
         'enter_missing_numbers': 'Entrez les nombres manquants',
         'well_played': 'Bien joué',
         'the_answer_is': 'La reponse est',
         'exercise_is_finished': "L'exercice est terminé",
         'it_took_you': "ça vous a pris",
         'you_are_a_genius': "vous êtes un genie",
         'well_played_but_there_is_space_for_improvement': "bien joué, mais il y a de l'espace pour amelioration",
         'you_have_to_practice_more': "il faut pratiquer plus",
         'try_to_speed_up': "Essayez de faire les calculs plus vite",
         'about': "À propos",
         'integer_is_required': "Un entier est requis",
         'number_of_exercises_should_be': "Le nombre d'exercices devrait être entre",
         'addition': "Addition",
         'subtraction': "Soustraction",
         'multiplication': "Multiplication",
         'division': "Division",
         'choose_operations': "Choisis les opérations:",
         'you_need_to_select_at_least_one_operation': "Tu dois choisir au moins une opération!",
         'and': "et",
         'i_can_compute_numbers_up_to': "Je peux faire les calculs avec les nombres jusqu'à",
         'show_all_equations': "Afficher tous les équations",
         'sec': "sec",
        },
  'en': {
         'app_name': 'Arithmetics',
         'app_tagline': 'Practice one equation at a time',
         'hello': 'Hi',
         'guest': 'Guest',
         'pls_enter_your_name': 'Please enter your name',
         'lets_do_few_exercises': "let's do few exercises",
         'lets_do_few': "let's do few",
         'exercises': 'exercises',
         'yes_lets_start': "Yes, start",
         'enter_missing_numbers': "Enter missing numbers",
         'well_played': 'Well played',
         'the_answer_is': 'The answer is',
         'exercise_is_finished': 'The exercise is completed',
         'it_took_you': "it took you",
         'you_are_a_genius': "you are a genius",
         'well_played_but_there_is_space_for_improvement': "well played, but there is still space for improvement",
         'you_have_to_practice_more': "you have to practice more",
         'try_to_speed_up': "Try to speed up your calculations",
         'about': "About",
         'integer_is_required': "An integer is required",
         'number_of_exercises_should_be': "Number of exercises should be between",
         'addition': "Addition",
         'subtraction': "Subtraction",
         'multiplication': "Multiplication",
         'division': "Division",
         'choose_operations': "Choose operations:",
         'you_need_to_select_at_least_one_operation': "You have to choose at least one operation!",
         'and': "and",
         'i_can_compute_numbers_up_to': "I can compute numbers up to",
         'show_all_equations': "Show all equations",
        },
  'uk': {
        'app_name': 'Арифметика',
        'app_tagline': 'Тренуйся — одне рівняння за раз',
        'hello': 'Привіт',
        'guest': 'Гість',
        'pls_enter_your_name': "Будь ласка, введіть своє ім'я",
        'lets_do_few_exercises': "виконаємо кілька вправ",
        'lets_do_few': "давайте зробимо декілька",
        'exercises': 'вправ',
        'yes_lets_start': "Так, почати",
        'enter_missing_numbers': "Введіть пропущені числа",
        'well_played': 'Правильно',
        'the_answer_is': 'Ні, відповідь',
        'exercise_is_finished': 'Вправу завершено',
        'it_took_you': "вам знадобилося",
        'you_are_a_genius': "Ви геній",
        'well_played_but_there_is_space_for_improvement': "добре зіграно, але ще є місце для вдосконалення",
        'you_have_to_practice_more': "ви повинні тренуватися більше",
        'try_to_speed_up': "Спробуйте пришвидшити свої обчислення",
        'about': "Інформація",
        'integer_is_required': "Потрібне ціле число",
        'number_of_exercises_should_be': "Кількість вправ має бути між",
        'addition': "Додавання",
        'subtraction': "Віднімання",
        'multiplication': "Множення",
        'division': "Ділення",
        'choose_operations': "Виберіть операції:",
        'you_need_to_select_at_least_one_operation': "Ви повинні вибрати принаймні одну операцію!",
        'and': "і",
        'i_can_compute_numbers_up_to': "Я можу обчислювати числа до",
        'show_all_equations': "Показати всі рівняння",
       }
  
}



function getStartingLocale() {
  const browserLocale = getBrowserLocale({ countryCodeOnly: true })

  if (supportedLocalesInclude(browserLocale)) {
    return browserLocale
  } else {
    return import.meta.env.VITE_I18N_LOCALE || "en"
  } 
}


export function getI18n() {
  return createI18n({
    locale: getStartingLocale(),
    fallbackLocale: 'en',
    messages: messages,
    legacy: false
  });
}
